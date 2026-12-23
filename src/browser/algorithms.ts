import {
  bindResetAllButton,
  bindScaleControl,
  bindSettingsDialog,
  bindThemeSelector,
} from "./shared_controls";
import { state } from "./state";

function bindTabs(): void {
  type AlgorithmTab = "oll" | "pll";

  const ollTab = getTabButton("#tab-oll");
  const pllTab = getTabButton("#tab-pll");
  const ollPanel = getPanel("#panel-oll");
  const pllPanel = getPanel("#panel-pll");

  const tabs: readonly { button: HTMLButtonElement; id: AlgorithmTab; panel: HTMLElement }[] = [
    { button: ollTab, id: "oll", panel: ollPanel },
    { button: pllTab, id: "pll", panel: pllPanel },
  ];

  const selectTab = (
    activeId: AlgorithmTab,
    options?: { focus?: boolean; updateHash?: boolean },
  ) => {
    document.documentElement.dataset["algTab"] = activeId;
    for (const tab of tabs) {
      const isSelected = tab.id === activeId;
      tab.button.setAttribute("aria-selected", String(isSelected));
      tab.button.tabIndex = isSelected ? 0 : -1;
      tab.panel.hidden = !isSelected;
      if (isSelected && options?.focus) {
        tab.button.focus();
      }
    }
    if (options?.updateHash) {
      globalThis.history.replaceState(undefined, "", `#${activeId}`);
    }
  };

  for (const [index, tab] of tabs.entries()) {
    tab.button.addEventListener("click", () => {
      selectTab(tab.id, { updateHash: true });
    });
    tab.button.addEventListener("keydown", event => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
        return;
      }
      event.preventDefault();
      const delta = event.key === "ArrowRight" ? 1 : -1;
      const nextTab = tabs[(index + delta + tabs.length) % tabs.length]!;
      selectTab(nextTab.id, { focus: true, updateHash: true });
    });
  }

  const initialTab: AlgorithmTab = globalThis.location.hash === "#pll" ? "pll" : "oll";
  selectTab(initialTab);
}

function getPanel(selector: string): HTMLElement {
  const element = document.querySelector(selector);
  if (!(element instanceof HTMLElement)) {
    throw new TypeError(`unable to find ${selector} [err3p7qk2m]`);
  }
  return element;
}

function getTabButton(selector: string): HTMLButtonElement {
  const element = document.querySelector(selector);
  if (!(element instanceof HTMLButtonElement)) {
    throw new TypeError(`unable to find ${selector} [err4w9rn6c]`);
  }
  return element;
}

function main() {
  const resetTheme = bindThemeSelector();
  bindTabs();
  bindSettingsDialog();

  const resetCubeScale = bindScaleControl({
    cssVariable: "--cube-scale",
    downButtonSelector: "#cube-scale-down",
    getStoredValue: () => state.algorithmCubeScale,
    inputSelector: "#cube-scale-input",
    resetButtonSelector: "#cube-scale-reset",
    setStoredValue: value => {
      state.algorithmCubeScale = value;
    },
    upButtonSelector: "#cube-scale-up",
  });

  const resetTextScale = bindScaleControl({
    cssVariable: "--text-scale",
    downButtonSelector: "#text-scale-down",
    getStoredValue: () => state.algorithmTextScale,
    inputSelector: "#text-scale-input",
    resetButtonSelector: "#text-scale-reset",
    setStoredValue: value => {
      state.algorithmTextScale = value;
    },
    upButtonSelector: "#text-scale-up",
  });

  bindResetAllButton("#settings-reset-all", [resetTheme, resetCubeScale, resetTextScale]);
}

main();
