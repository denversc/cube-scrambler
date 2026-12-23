import { solvedCube } from "../cube";
import { generateScrambledCube, type GenerateScrambledCubeResult } from "../scramble";
import { transform } from "../transform";
import { renderCube, renderScrambleText } from "./scramble_renderer";
import {
  bindKeyboardShortcutsSelector,
  bindResetAllButton,
  bindScaleControl,
  bindSettingsDialog,
  bindThemeSelector,
  isKeyboardShortcutsEnabled,
} from "./shared_controls";
import { state } from "./state";
import { loadUi, type Ui } from "./ui";

declare let ce2ycyt3gs_appVersion: string | undefined;
declare let ce2ycyt3gs_isCapacitor: boolean | undefined;

interface AppRuntime {
  copyFeedbackTimeout: ReturnType<typeof setTimeout> | undefined;
  currentMoves: string[];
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

function generateAndRenderScramble(ui: Ui, runtime: AppRuntime) {
  const scrambleResult = generateScrambledCube();
  state.lastScramble = scrambleResult.moves;
  renderScramble(ui, runtime, scrambleResult);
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

  const resetTheme = bindThemeSelector();
  const resetShortcuts = bindKeyboardShortcutsSelector();
  bindSettingsDialog();

  const settingsDialog = document.querySelector("#settings-dialog");
  if (!(settingsDialog instanceof HTMLDialogElement)) {
    throw new TypeError("unable to find #settings-dialog [err6q3np7v]");
  }

  const shortcutsDialog = document.querySelector("#shortcuts-dialog");
  if (!(shortcutsDialog instanceof HTMLDialogElement)) {
    throw new TypeError("unable to find #shortcuts-dialog [err8h4kp2v]");
  }

  const shortcutsButton = document.querySelector("#shortcuts-button");
  if (!(shortcutsButton instanceof HTMLButtonElement)) {
    throw new TypeError("unable to find #shortcuts-button [err5t2mw9c]");
  }

  const shortcutsCloseButton = document.querySelector("#shortcuts-close");
  if (!(shortcutsCloseButton instanceof HTMLButtonElement)) {
    throw new TypeError("unable to find #shortcuts-close [err3n7qx4r]");
  }

  const settingsShortcutsHelpButton = document.querySelector("#settings-shortcuts-help");
  if (!(settingsShortcutsHelpButton instanceof HTMLButtonElement)) {
    throw new TypeError("unable to find #settings-shortcuts-help [err6v2km8z]");
  }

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

  const resetCubeScale = bindScaleControl({
    cssVariable: "--cube-scale",
    downButtonSelector: "#cube-scale-down",
    getStoredValue: () => state.scramblerCubeScale,
    inputSelector: "#cube-scale-input",
    resetButtonSelector: "#cube-scale-reset",
    setStoredValue: value => {
      state.scramblerCubeScale = value;
    },
    upButtonSelector: "#cube-scale-up",
  });

  const resetTextScale = bindScaleControl({
    cssVariable: "--text-scale",
    downButtonSelector: "#text-scale-down",
    getStoredValue: () => state.scramblerTextScale,
    inputSelector: "#text-scale-input",
    resetButtonSelector: "#text-scale-reset",
    setStoredValue: value => {
      state.scramblerTextScale = value;
    },
    upButtonSelector: "#text-scale-up",
  });

  bindResetAllButton("#settings-reset-all", [
    resetTheme,
    resetTextScale,
    resetCubeScale,
    resetShortcuts,
  ]);

  ui.generateButton.addEventListener("click", event => {
    event.preventDefault();
    generateAndRenderScramble(ui, runtime);
  });

  ui.copyButton.addEventListener("click", event => {
    event.preventDefault();
    void copyScramble(ui, runtime);
  });

  document.addEventListener("keydown", event => {
    if (
      !isKeyboardShortcutsEnabled(state.keyboardShortcutsMode ?? "auto") ||
      event.repeat ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      document.querySelector("dialog[open]") !== null ||
      isInteractiveTarget(event.target)
    ) {
      return;
    }

    if (event.code === "Space") {
      event.preventDefault();
      generateAndRenderScramble(ui, runtime);
      return;
    }

    switch (event.key) {
      case "/": {
        event.preventDefault();
        settingsDialog.showModal();
        break;
      }
      case "?": {
        event.preventDefault();
        shortcutsDialog.showModal();
        break;
      }
      case "a":
      case "A": {
        event.preventDefault();
        globalThis.location.assign("./algorithms.html");
        break;
      }
      case "c":
      case "C": {
        event.preventDefault();
        void copyScramble(ui, runtime);
        break;
      }
      default: {
        break;
      }
    }
  });

  const initialScramble = state.lastScramble;
  if (initialScramble) {
    const cube = solvedCube();
    transform(cube, initialScramble);
    renderScramble(ui, runtime, { cube, moves: initialScramble });
  } else {
    generateAndRenderScramble(ui, runtime);
  }

  document.documentElement.dataset["ready"] = "true";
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
