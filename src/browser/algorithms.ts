import {
  bindKeyboardShortcutsSelector,
  bindResetAllButton,
  bindScaleControl,
  bindSettingsDialog,
  bindShortcutsDialog,
  bindThemeSelector,
  shouldHandleGlobalShortcut,
} from "./shared_controls";
import { state } from "./state";

type AlgorithmTab = "oll" | "pll";

interface GroupControls {
  reset: () => void;
  toggle: (group: string) => void;
}

interface TabControls {
  getActiveTab: () => AlgorithmTab;
  switchTab: () => void;
}

function bindCollapsibleGroups(): GroupControls {
  const configs: readonly {
    getCollapsed: () => boolean | undefined;
    group: string;
    setCollapsed: (collapsed: boolean | undefined) => void;
  }[] = [
    {
      getCollapsed: () => state.algOllEdgesCollapsed,
      group: "oll-edges",
      setCollapsed: value => {
        state.algOllEdgesCollapsed = value;
      },
    },
    {
      getCollapsed: () => state.algOllCornersCollapsed,
      group: "oll-corners",
      setCollapsed: value => {
        state.algOllCornersCollapsed = value;
      },
    },
    {
      getCollapsed: () => state.algPllCornersCollapsed,
      group: "pll-corners",
      setCollapsed: value => {
        state.algPllCornersCollapsed = value;
      },
    },
    {
      getCollapsed: () => state.algPllEdgesCollapsed,
      group: "pll-edges",
      setCollapsed: value => {
        state.algPllEdgesCollapsed = value;
      },
    },
  ];

  const applyCollapsed = (
    container: HTMLElement,
    button: HTMLButtonElement,
    isCollapsed: boolean,
  ) => {
    container.dataset["collapsed"] = String(isCollapsed);
    button.setAttribute("aria-expanded", String(!isCollapsed));
  };

  const entries = configs.map(config => {
    const container = document.querySelector(
      `.alg-group[data-group="${CSS.escape(config.group)}"]`,
    );
    if (!(container instanceof HTMLElement)) {
      throw new TypeError(`unable to find .alg-group[data-group="${config.group}"] [err2k8vq5m]`);
    }
    const button = container.querySelector(".group-label");
    if (!(button instanceof HTMLButtonElement)) {
      throw new TypeError(
        `unable to find .group-label inside .alg-group[data-group="${config.group}"] [err5d3hn8w]`,
      );
    }

    const initialCollapsed = config.getCollapsed() ?? false;
    applyCollapsed(container, button, initialCollapsed);
    document.documentElement.removeAttribute(`data-collapse-${config.group}`);

    button.addEventListener("click", () => {
      const isNextCollapsed = container.dataset["collapsed"] !== "true";
      config.setCollapsed(isNextCollapsed ? true : undefined);
      applyCollapsed(container, button, isNextCollapsed);
    });

    return { button, config, container };
  });

  return {
    reset: () => {
      for (const entry of entries) {
        applyCollapsed(entry.container, entry.button, false);
      }
    },
    toggle: group => {
      const entry = entries.find(item => item.config.group === group);
      if (!entry) {
        return;
      }
      const isNextCollapsed = entry.container.dataset["collapsed"] !== "true";
      entry.config.setCollapsed(isNextCollapsed ? true : undefined);
      applyCollapsed(entry.container, entry.button, isNextCollapsed);
    },
  };
}

function bindTabs(): TabControls {
  const ollTab = getTabButton("#tab-oll");
  const pllTab = getTabButton("#tab-pll");
  const ollPanel = getPanel("#panel-oll");
  const pllPanel = getPanel("#panel-pll");

  const tabs: readonly { button: HTMLButtonElement; id: AlgorithmTab; panel: HTMLElement }[] = [
    { button: ollTab, id: "oll", panel: ollPanel },
    { button: pllTab, id: "pll", panel: pllPanel },
  ];

  let activeTab: AlgorithmTab = globalThis.location.hash === "#pll" ? "pll" : "oll";

  const selectTab = (
    activeId: AlgorithmTab,
    options?: { focus?: boolean; updateHash?: boolean },
  ) => {
    activeTab = activeId;
    document.documentElement.dataset["algTab"] = activeId;
    for (const tab of tabs) {
      const isSelected = tab.id === activeId;
      tab.button.setAttribute("aria-selected", String(isSelected));
      tab.button.tabIndex = isSelected ? 0 : -1;
      tab.panel.hidden = !isSelected;
      if (isSelected && options?.focus === true) {
        tab.button.focus();
      }
    }
    if (options?.updateHash === true) {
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

  selectTab(activeTab);

  return {
    getActiveTab: () => activeTab,
    switchTab: () => {
      selectTab(activeTab === "oll" ? "pll" : "oll", { updateHash: true });
    },
  };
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
  const resetShortcuts = bindKeyboardShortcutsSelector();
  const groupControls = bindCollapsibleGroups();
  const tabControls = bindTabs();
  bindSettingsDialog();

  const settingsDialog = document.querySelector("#settings-dialog");
  if (!(settingsDialog instanceof HTMLDialogElement)) {
    throw new TypeError("unable to find #settings-dialog [err6q3np7v]");
  }

  const shortcutsDialog = bindShortcutsDialog();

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

  bindResetAllButton("#settings-reset-all", [
    resetTheme,
    resetCubeScale,
    resetTextScale,
    resetShortcuts,
    groupControls.reset,
  ]);

  document.addEventListener("keydown", event => {
    if (!shouldHandleGlobalShortcut(event)) {
      return;
    }

    switch (event.key) {
      case "1": {
        event.preventDefault();
        groupControls.toggle(tabControls.getActiveTab() === "oll" ? "oll-edges" : "pll-corners");
        break;
      }
      case "2": {
        event.preventDefault();
        groupControls.toggle(tabControls.getActiveTab() === "oll" ? "oll-corners" : "pll-edges");
        break;
      }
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
      case "[":
      case "]": {
        event.preventDefault();
        tabControls.switchTab();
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
}

main();
