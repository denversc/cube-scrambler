import { bindScaleControl, bindSettingsDialog, bindThemeToggle } from "./shared_controls";
import { state } from "./state";

function main() {
  const themeButton = document.querySelector("#theme-button");
  if (!(themeButton instanceof HTMLButtonElement)) {
    throw new TypeError("unable to find #theme-button [err8k2qm4w]");
  }

  bindThemeToggle(themeButton);
  bindSettingsDialog();

  bindScaleControl({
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

  bindScaleControl({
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
}

main();
