import {
  bindKeyboardShortcutsSelector,
  bindResetAllButton,
  bindSettingsDialog,
  bindShortcutsDialog,
  bindThemeSelector,
  shouldHandleGlobalShortcut,
} from "./shared_controls";
import {
  state,
  type TimerDecimals,
  type TimerLayout,
  type TimerRotation,
  type TimerStartMode,
} from "./state";

declare let ce2ycyt3gs_isCapacitor: boolean | undefined;

const HOLD_TIME_DEFAULT_SECONDS = 0.8;
const HOLD_TIME_MAX_SECONDS = 10;
const HOLD_TIME_MIN_SECONDS = 0;
const HOLD_TIME_STEP_SECONDS = 0.1;
const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
const TOUCH_MEDIA_QUERY = "(hover: none) and (pointer: coarse)";

function bindCapacitorFullscreenButton(): () => void {
  const button = getElement("#fullscreen-button", HTMLButtonElement);
  let isFullscreen = false;

  const updateUi = () => {
    document.documentElement.dataset["appFullscreen"] = String(isFullscreen);
    const label = isFullscreen ? "Exit fullscreen" : "Enter fullscreen";
    button.setAttribute("aria-label", label);
    button.title = label;
    button.replaceChildren(createFullscreenIcon(isFullscreen));
  };

  const toggle = () => {
    isFullscreen = !isFullscreen;
    updateUi();
    void import("@capacitor/status-bar")
      .then(({ StatusBar }) => (isFullscreen ? StatusBar.hide() : StatusBar.show()))
      .catch(() => {
        // Ignore status bar plugin errors.
      });
  };

  button.hidden = false;
  updateUi();
  button.addEventListener("click", toggle);

  return toggle;
}

function bindFullscreenButton(): () => void {
  if (ce2ycyt3gs_isCapacitor === true) {
    return bindCapacitorFullscreenButton();
  }
  if (!document.fullscreenEnabled) {
    return () => {
      // Fullscreen API is unavailable in this browser.
    };
  }
  const button = getElement("#fullscreen-button", HTMLButtonElement);

  const updateIcon = () => {
    const isFullscreen = document.fullscreenElement !== null;
    const label = isFullscreen ? "Exit fullscreen" : "Enter fullscreen";
    button.setAttribute("aria-label", label);
    button.title = label;
    button.replaceChildren(createFullscreenIcon(isFullscreen));
  };

  const toggle = () => {
    if (document.fullscreenElement === null) {
      void document.documentElement.requestFullscreen().catch(() => {
        // Ignore browser rejections (e.g. unsupported mode or lost gesture).
      });
    } else {
      void document.exitFullscreen().catch(() => {
        // Ignore browser rejections when exiting fullscreen.
      });
    }
  };

  button.hidden = false;
  updateIcon();
  button.addEventListener("click", toggle);
  document.addEventListener("fullscreenchange", updateIcon);

  return toggle;
}

function bindHoldTimeControl(): () => void {
  const downButton = getElement("#hold-time-down", HTMLButtonElement);
  const input = getElement("#hold-time-input", HTMLInputElement);
  const resetButton = getElement("#hold-time-reset", HTMLButtonElement);
  const upButton = getElement("#hold-time-up", HTMLButtonElement);

  const clamp = (value: number): number => {
    const rounded = Math.round(value * 100) / 100;
    return Math.min(HOLD_TIME_MAX_SECONDS, Math.max(HOLD_TIME_MIN_SECONDS, rounded));
  };

  const getCurrent = (): number => clamp(state.timerHoldTimeSeconds ?? HOLD_TIME_DEFAULT_SECONDS);

  const apply = (seconds: number) => {
    input.value = `${seconds}s`;
    downButton.disabled = seconds <= HOLD_TIME_MIN_SECONDS;
    resetButton.disabled = seconds === HOLD_TIME_DEFAULT_SECONDS;
    upButton.disabled = seconds >= HOLD_TIME_MAX_SECONDS;
  };

  const update = (nextSeconds: number) => {
    const clamped = clamp(nextSeconds);
    state.timerHoldTimeSeconds = clamped;
    apply(clamped);
  };

  let wasCancelled = false;
  apply(getCurrent());

  downButton.addEventListener("click", () => {
    update(getCurrent() - HOLD_TIME_STEP_SECONDS);
  });
  resetButton.addEventListener("click", () => {
    update(HOLD_TIME_DEFAULT_SECONDS);
  });
  upButton.addEventListener("click", () => {
    update(getCurrent() + HOLD_TIME_STEP_SECONDS);
  });
  input.addEventListener("focus", () => {
    wasCancelled = false;
    input.value = String(getCurrent());
    input.select();
  });
  input.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      event.preventDefault();
      input.blur();
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      wasCancelled = true;
      input.blur();
    }
  });
  input.addEventListener("blur", () => {
    if (wasCancelled) {
      wasCancelled = false;
      apply(getCurrent());
      return;
    }
    const trimmed = input.value.trim().replace(/s$/iu, "");
    if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/u.test(trimmed)) {
      apply(getCurrent());
      return;
    }
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed) || parsed < 0) {
      apply(getCurrent());
      return;
    }
    update(parsed);
  });

  return () => {
    apply(HOLD_TIME_DEFAULT_SECONDS);
  };
}

function bindSegmentedSetting<T extends boolean | number | string>(
  attributeName: string,
  options: readonly T[],
  getValue: () => T,
  setValue: (value: T) => void,
  onChange: (value: T) => void,
  defaultValue: T,
): () => void {
  const buttons = options.map(option => {
    const selector = `.segmented-control [${attributeName}="${String(option)}"]`;
    const element = document.querySelector(selector);
    if (!(element instanceof HTMLButtonElement)) {
      throw new TypeError(`unable to find ${selector} [err3k9vn2p]`);
    }
    return { button: element, option };
  });

  const apply = (value: T) => {
    for (const entry of buttons) {
      entry.button.setAttribute("aria-pressed", String(entry.option === value));
    }
    onChange(value);
  };

  for (const { button, option } of buttons) {
    button.addEventListener("click", () => {
      setValue(option);
      apply(option);
    });
  }

  apply(getValue());

  return () => {
    apply(defaultValue);
  };
}

function createFullscreenIcon(isFullscreen: boolean): SVGSVGElement {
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

  const paths = isFullscreen
    ? [
        "M8 3v3a2 2 0 0 1-2 2H3",
        "M21 8h-3a2 2 0 0 1-2-2V3",
        "M3 16h3a2 2 0 0 1 2 2v3",
        "M16 21v-3a2 2 0 0 1 2-2h3",
      ]
    : [
        "M8 3H5a2 2 0 0 0-2 2v3",
        "M21 8V5a2 2 0 0 0-2-2h-3",
        "M3 16v3a2 2 0 0 0 2 2h3",
        "M16 21h3a2 2 0 0 0 2-2v-3",
      ];

  for (const d of paths) {
    const path = document.createElementNS(SVG_NAMESPACE, "path");
    path.setAttribute("d", d);
    svg.append(path);
  }
  return svg;
}

function formatTime(elapsedMs: number, decimals: TimerDecimals): string {
  const factor = 10 ** decimals;
  const roundedUnits = Math.floor((elapsedMs / 1000) * factor);
  const totalSeconds = Math.floor(roundedUnits / factor);
  const fraction = roundedUnits % factor;

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  const secondsText =
    minutes > 0 ? `${minutes}:${String(seconds).padStart(2, "0")}` : String(seconds);
  return decimals === 0
    ? secondsText
    : `${secondsText}.${String(fraction).padStart(decimals, "0")}`;
}

function getElement<T extends HTMLElement>(selector: string, ctor: new () => T): T {
  const element = document.querySelector(selector);
  if (!(element instanceof ctor)) {
    throw new TypeError(`unable to find ${selector} [err7q2mw5k]`);
  }
  return element;
}

function main() {
  type TimerState = "armed" | "holding" | "idle" | "running" | "stopped";

  const page = getElement(".page", HTMLElement);
  const deck = getElement("#timer-deck", HTMLElement);
  const digits = getElement("#timer-digits", HTMLElement);
  const copyFeedback = getElement("#copy-feedback", HTMLElement);
  const copyFeedbackLabel = getElement("#copy-feedback-label", HTMLElement);
  const padLeft = getElement("#pad-left", HTMLElement);
  const padRight = getElement("#pad-right", HTMLElement);
  const settingsDialog = getElement("#settings-dialog", HTMLDialogElement);

  const resetTheme = bindThemeSelector();
  const resetShortcuts = bindKeyboardShortcutsSelector();
  bindSettingsDialog();
  const shortcutsDialog = bindShortcutsDialog();
  const toggleFullscreen = bindFullscreenButton();

  let timerState: TimerState = "idle";
  let elapsedMs = 0;
  let startTimeMs = 0;
  let armTimeoutId: ReturnType<typeof setTimeout> | undefined;
  let copyFeedbackTimeoutId: ReturnType<typeof setTimeout> | undefined;
  let frameId: number | undefined;
  let isSpaceHeld = false;
  let isLeftShiftHeld = false;
  let isRightShiftHeld = false;
  let shouldIgnoreSpaceUntilUp = false;
  let shouldIgnoreShiftsUntilUp = false;
  let shouldIgnorePointersUntilUp = false;

  const activeLeftPointers = new Set<number>();
  const activeRightPointers = new Set<number>();
  const activeDeckPointers = new Set<number>();

  const getDecimals = (): TimerDecimals => state.timerDecimals ?? 3;
  const shouldHideWhileRunning = (): boolean => state.timerHideWhileRunning ?? false;
  const getStartMode = (): TimerStartMode => state.timerStartMode ?? "hold";
  const getLayout = (): "minimal" | "pads" => resolveLayout(state.timerLayout ?? "auto");

  const isLeftActive = () => activeLeftPointers.size > 0 || isLeftShiftHeld;
  const isRightActive = () => activeRightPointers.size > 0 || isRightShiftHeld;

  const renderDigits = () => {
    if (timerState === "running" && shouldHideWhileRunning()) {
      const decimals = getDecimals();
      digits.textContent = decimals === 0 ? "-" : `-.${"-".repeat(decimals)}`;
      digits.classList.add("hidden-run");
      return;
    }
    digits.classList.remove("hidden-run");
    digits.textContent = formatTime(elapsedMs, getDecimals());
  };

  const setTimerState = (nextState: TimerState) => {
    timerState = nextState;
    page.dataset["timerState"] = nextState;
    renderDigits();
  };

  const updatePadIndicators = () => {
    padLeft.dataset["active"] = String(isLeftActive());
    padRight.dataset["active"] = String(isRightActive());
  };

  const clearArmTimer = () => {
    if (armTimeoutId === undefined) {
      return;
    }
    clearTimeout(armTimeoutId);
    armTimeoutId = undefined;
  };

  const cancelAnimation = () => {
    if (frameId === undefined) {
      return;
    }
    cancelAnimationFrame(frameId);
    frameId = undefined;
  };

  const tick = () => {
    if (timerState !== "running") {
      return;
    }
    elapsedMs = performance.now() - startTimeMs;
    renderDigits();
    frameId = requestAnimationFrame(tick);
  };

  const startTimer = () => {
    clearArmTimer();
    elapsedMs = 0;
    startTimeMs = performance.now();
    setTimerState("running");
    frameId = requestAnimationFrame(tick);
  };

  const stopTimer = () => {
    if (timerState !== "running") {
      return;
    }
    elapsedMs = performance.now() - startTimeMs;
    cancelAnimation();
    setTimerState("stopped");
  };

  const beginHolding = () => {
    if (timerState === "holding" || timerState === "armed" || timerState === "running") {
      return;
    }
    if (getStartMode() === "instant") {
      startTimer();
      return;
    }
    clearArmTimer();
    elapsedMs = 0;
    const holdMs = (state.timerHoldTimeSeconds ?? HOLD_TIME_DEFAULT_SECONDS) * 1000;
    if (holdMs <= 0) {
      setTimerState("armed");
      return;
    }
    setTimerState("holding");
    armTimeoutId = setTimeout(() => {
      armTimeoutId = undefined;
      if (timerState === "holding") {
        setTimerState("armed");
      }
    }, holdMs);
  };

  const releaseHold = () => {
    if (timerState === "holding") {
      clearArmTimer();
      setTimerState("idle");
    } else if (timerState === "armed") {
      startTimer();
    }
  };

  const handlePadDown = (side: "left" | "right", event: PointerEvent) => {
    if (event.button !== 0 && event.pointerType === "mouse") {
      return;
    }
    event.stopPropagation();
    const targetSet = side === "left" ? activeLeftPointers : activeRightPointers;
    targetSet.add(event.pointerId);
    updatePadIndicators();

    if (timerState === "running") {
      if (isLeftActive() && isRightActive()) {
        stopTimer();
        shouldIgnorePointersUntilUp = true;
      }
      return;
    }
    if (shouldIgnorePointersUntilUp) {
      return;
    }
    if (getStartMode() === "instant") {
      startTimer();
      shouldIgnorePointersUntilUp = true;
      return;
    }
    if (isLeftActive() && isRightActive()) {
      beginHolding();
    }
  };

  const handlePadUp = (side: "left" | "right", event: PointerEvent) => {
    const targetSet = side === "left" ? activeLeftPointers : activeRightPointers;
    targetSet.delete(event.pointerId);
    updatePadIndicators();

    if (!isLeftActive() && !isRightActive()) {
      shouldIgnorePointersUntilUp = false;
    }
    if (!isLeftActive() || !isRightActive()) {
      releaseHold();
    }
  };

  padLeft.addEventListener("pointerdown", event => {
    handlePadDown("left", event);
  });
  padLeft.addEventListener("pointerup", event => {
    handlePadUp("left", event);
  });
  padLeft.addEventListener("pointercancel", event => {
    handlePadUp("left", event);
  });

  padRight.addEventListener("pointerdown", event => {
    handlePadDown("right", event);
  });
  padRight.addEventListener("pointerup", event => {
    handlePadUp("right", event);
  });
  padRight.addEventListener("pointercancel", event => {
    handlePadUp("right", event);
  });

  const preventDefault = (event: Event) => {
    event.preventDefault();
  };
  for (const element of [deck, padLeft, padRight]) {
    element.addEventListener("touchstart", preventDefault, { passive: false });
    element.addEventListener("contextmenu", preventDefault);
  }

  deck.addEventListener("pointerdown", event => {
    if (getLayout() !== "minimal") {
      return;
    }
    if (event.button !== 0 && event.pointerType === "mouse") {
      return;
    }
    activeDeckPointers.add(event.pointerId);
    if (timerState === "running") {
      stopTimer();
      shouldIgnorePointersUntilUp = true;
      return;
    }
    if (shouldIgnorePointersUntilUp) {
      return;
    }
    beginHolding();
    if (getStartMode() === "instant") {
      shouldIgnorePointersUntilUp = true;
    }
  });

  const handleDeckUp = (event: PointerEvent) => {
    if (getLayout() !== "minimal") {
      return;
    }
    activeDeckPointers.delete(event.pointerId);
    if (activeDeckPointers.size > 0) {
      return;
    }

    shouldIgnorePointersUntilUp = false;
    releaseHold();
  };

  deck.addEventListener("pointerup", handleDeckUp);
  deck.addEventListener("pointercancel", handleDeckUp);

  const showCopyFeedback = (copiedText: string, isSuccess: boolean) => {
    if (copyFeedbackTimeoutId !== undefined) {
      clearTimeout(copyFeedbackTimeoutId);
    }
    copyFeedbackLabel.textContent = isSuccess ? `Copied "${copiedText}"` : "Copy failed";
    copyFeedback.classList.toggle("failed", !isSuccess);
    copyFeedback.classList.add("visible");
    copyFeedbackTimeoutId = setTimeout(() => {
      copyFeedback.classList.remove("visible", "failed");
      copyFeedbackTimeoutId = undefined;
    }, 1500);
  };

  const copyDisplayedTime = async () => {
    if (timerState === "running") {
      return;
    }
    const text = formatTime(elapsedMs, getDecimals());
    try {
      await navigator.clipboard.writeText(text);
      showCopyFeedback(text, true);
    } catch {
      showCopyFeedback(text, false);
    }
  };

  digits.addEventListener("pointerdown", event => {
    if (timerState === "running") {
      return;
    }
    event.stopPropagation();
  });
  digits.addEventListener(
    "touchstart",
    event => {
      if (timerState === "running") {
        return;
      }
      event.stopPropagation();
    },
    { passive: true },
  );
  digits.addEventListener("click", event => {
    if (timerState === "running") {
      return;
    }
    event.stopPropagation();
    void copyDisplayedTime();
  });

  const resetStartMode = bindSegmentedSetting<TimerStartMode>(
    "data-start-mode",
    ["hold", "instant"],
    () => state.timerStartMode ?? "hold",
    value => {
      state.timerStartMode = value;
    },
    () => {
      // Nothing extra needed beyond stored state.
    },
    "hold",
  );

  const resetHoldTime = bindHoldTimeControl();

  const resetLayout = bindSegmentedSetting<TimerLayout>(
    "data-layout-mode",
    ["auto", "minimal", "pads"],
    () => state.timerLayout ?? "auto",
    value => {
      state.timerLayout = value;
    },
    value => {
      document.documentElement.dataset["timerLayout"] = resolveLayout(value);
    },
    "auto",
  );

  const resetRotation = bindSegmentedSetting<TimerRotation>(
    "data-rotation",
    [0, 90, 180, 270],
    () => state.timerRotation ?? 0,
    value => {
      state.timerRotation = value;
    },
    value => {
      document.documentElement.dataset["timerRotation"] = String(value);
    },
    0,
  );

  const resetDecimals = bindSegmentedSetting<TimerDecimals>(
    "data-decimals",
    [0, 1, 2, 3],
    () => state.timerDecimals ?? 3,
    value => {
      state.timerDecimals = value;
    },
    () => {
      renderDigits();
    },
    3,
  );

  const resetHideRunning = bindSegmentedSetting<boolean>(
    "data-hide-running",
    [false, true],
    () => state.timerHideWhileRunning ?? false,
    value => {
      state.timerHideWhileRunning = value;
    },
    () => {
      renderDigits();
    },
    false,
  );

  globalThis.matchMedia(TOUCH_MEDIA_QUERY).addEventListener("change", () => {
    if ((state.timerLayout ?? "auto") !== "auto") {
      return;
    }
    document.documentElement.dataset["timerLayout"] = resolveLayout("auto");
  });

  bindResetAllButton("#settings-reset-all", [
    resetTheme,
    resetShortcuts,
    resetStartMode,
    resetHoldTime,
    resetLayout,
    resetRotation,
    resetDecimals,
    resetHideRunning,
  ]);

  document.addEventListener("keydown", event => {
    if (document.querySelector("dialog[open]") !== null) {
      return;
    }

    // Any key stops a running solve immediately, except Shift in Pads mode requires both.
    if (timerState === "running") {
      event.preventDefault();
      if (event.code === "ShiftLeft" || event.code === "ShiftRight") {
        if (event.code === "ShiftLeft") {
          isLeftShiftHeld = true;
        } else {
          isRightShiftHeld = true;
        }
        updatePadIndicators();
        if (getLayout() === "pads" && !(isLeftActive() && isRightActive())) {
          return;
        }
        stopTimer();
        shouldIgnoreShiftsUntilUp = true;
        return;
      }
      stopTimer();
      if (event.code === "Space") {
        shouldIgnoreSpaceUntilUp = true;
      }
      return;
    }

    if (
      (event.code === "ShiftLeft" || event.code === "ShiftRight") &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      if (event.repeat) {
        return;
      }
      if (event.code === "ShiftLeft") {
        isLeftShiftHeld = true;
      } else {
        isRightShiftHeld = true;
      }
      updatePadIndicators();

      if (shouldIgnoreShiftsUntilUp) {
        return;
      }

      if (getLayout() === "pads") {
        if (getStartMode() === "instant") {
          startTimer();
          shouldIgnoreShiftsUntilUp = true;
          return;
        }
        if (isLeftActive() && isRightActive()) {
          beginHolding();
        }
      } else {
        beginHolding();
        if (getStartMode() === "instant") {
          shouldIgnoreShiftsUntilUp = true;
        }
      }
      return;
    }

    if (event.code === "Space" && !event.ctrlKey && !event.metaKey && !event.altKey) {
      if (
        event.target instanceof HTMLElement &&
        ["A", "BUTTON", "INPUT", "SELECT", "TEXTAREA"].includes(event.target.tagName)
      ) {
        return;
      }
      event.preventDefault();
      if (shouldIgnoreSpaceUntilUp || isSpaceHeld || event.repeat) {
        return;
      }
      isSpaceHeld = true;
      beginHolding();
      if (getStartMode() === "instant") {
        shouldIgnoreSpaceUntilUp = true;
      }
      return;
    }

    if (!shouldHandleGlobalShortcut(event)) {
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
        void copyDisplayedTime();
        break;
      }
      case "f":
      case "F": {
        event.preventDefault();
        toggleFullscreen();
        break;
      }
      case "s":
      case "S": {
        event.preventDefault();
        globalThis.location.assign("./index.html");
        break;
      }
      default: {
        break;
      }
    }
  });

  document.addEventListener("keyup", event => {
    if (event.code === "Space") {
      isSpaceHeld = false;
      if (shouldIgnoreSpaceUntilUp) {
        shouldIgnoreSpaceUntilUp = false;
        return;
      }
      releaseHold();
      return;
    }

    if (!(event.code === "ShiftLeft" || event.code === "ShiftRight")) {
      return;
    }

    if (event.code === "ShiftLeft") {
      isLeftShiftHeld = false;
    } else {
      isRightShiftHeld = false;
    }
    updatePadIndicators();

    if (shouldIgnoreShiftsUntilUp) {
      if (!isLeftShiftHeld && !isRightShiftHeld) {
        shouldIgnoreShiftsUntilUp = false;
      }
      return;
    }

    if (getLayout() === "pads") {
      if (!isLeftActive() || !isRightActive()) {
        releaseHold();
      }
    } else if (!isLeftShiftHeld && !isRightShiftHeld) {
      releaseHold();
    }
  });

  globalThis.addEventListener("blur", () => {
    isSpaceHeld = false;
    isLeftShiftHeld = false;
    isRightShiftHeld = false;
    shouldIgnoreSpaceUntilUp = false;
    shouldIgnoreShiftsUntilUp = false;
    shouldIgnorePointersUntilUp = false;
    activeLeftPointers.clear();
    activeRightPointers.clear();
    activeDeckPointers.clear();
    updatePadIndicators();
    if (!(timerState === "holding" || timerState === "armed")) {
      return;
    }

    clearArmTimer();
    setTimerState("idle");
  });

  renderDigits();
  document.documentElement.dataset["ready"] = "true";
}

function resolveLayout(layout: TimerLayout): "minimal" | "pads" {
  if (layout === "minimal" || layout === "pads") {
    return layout;
  }
  return globalThis.matchMedia(TOUCH_MEDIA_QUERY).matches ? "pads" : "minimal";
}

main();
