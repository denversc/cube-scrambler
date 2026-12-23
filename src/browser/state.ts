import { isMove, type Move } from "../cube";

export type ButtonFooterSwapMode = "auto" | "off" | "on";
export type KeyboardShortcutsMode = "auto" | "off" | "on";

export interface State {
  algOllCornersCollapsed: boolean | undefined;
  algOllEdgesCollapsed: boolean | undefined;
  algorithmCubeScale: number | undefined;
  algorithmTextScale: number | undefined;
  algPllCornersCollapsed: boolean | undefined;
  algPllEdgesCollapsed: boolean | undefined;
  buttonFooterSwapMode: ButtonFooterSwapMode | undefined;
  keyboardShortcutsMode: KeyboardShortcutsMode | undefined;
  lastScramble: Move[] | undefined;
  scramblerCubeScale: number | undefined;
  scramblerTextScale: number | undefined;
  themeMode: ThemeMode | undefined;
  timerDecimals: TimerDecimals | undefined;
  timerHideWhileRunning: boolean | undefined;
  timerHoldTimeSeconds: number | undefined;
  timerLayout: TimerLayout | undefined;
  timerRotation: TimerRotation | undefined;
  timerStartMode: TimerStartMode | undefined;
}

export type ThemeMode = "auto" | "dark" | "light";
export type TimerDecimals = 0 | 1 | 2 | 3;
export type TimerLayout = "auto" | "minimal" | "pads";
export type TimerRotation = 0 | 90 | 180 | 270;
export type TimerStartMode = "hold" | "instant";

const Keys = Object.freeze({
  algOllCornersCollapsed: "algOllCornersCollapsed",
  algOllEdgesCollapsed: "algOllEdgesCollapsed",
  algorithmCubeScale: "algorithmCubeScale",
  algorithmTextScale: "algorithmTextScale",
  algPllCornersCollapsed: "algPllCornersCollapsed",
  algPllEdgesCollapsed: "algPllEdgesCollapsed",
  buttonFooterSwapMode: "buttonFooterSwapMode",
  keyboardShortcutsMode: "keyboardShortcutsMode",
  lastScramble: "lastScramble",
  scramblerCubeScale: "scramblerCubeScale",
  scramblerTextScale: "scramblerTextScale",
  themeMode: "themeMode",
  timerDecimals: "timerDecimals",
  timerHideWhileRunning: "timerHideWhileRunning",
  timerHoldTimeSeconds: "timerHoldTimeSeconds",
  timerLayout: "timerLayout",
  timerRotation: "timerRotation",
  timerStartMode: "timerStartMode",
} as const);

type Key = keyof typeof Keys;
type Value<K extends Key> = State[K];

interface ValueAsserter<T> {
  (value: unknown): value is T;
}

class StateImpl implements State {
  get algOllCornersCollapsed(): boolean | undefined {
    return this.#values.algOllCornersCollapsed.load();
  }

  set algOllCornersCollapsed(value: boolean | undefined) {
    this.#values.algOllCornersCollapsed.store(value);
  }

  get algOllEdgesCollapsed(): boolean | undefined {
    return this.#values.algOllEdgesCollapsed.load();
  }

  set algOllEdgesCollapsed(value: boolean | undefined) {
    this.#values.algOllEdgesCollapsed.store(value);
  }

  get algorithmCubeScale(): number | undefined {
    return this.#values.algorithmCubeScale.load();
  }

  set algorithmCubeScale(value: number | undefined) {
    this.#values.algorithmCubeScale.store(value);
  }

  get algorithmTextScale(): number | undefined {
    return this.#values.algorithmTextScale.load();
  }

  set algorithmTextScale(value: number | undefined) {
    this.#values.algorithmTextScale.store(value);
  }

  get algPllCornersCollapsed(): boolean | undefined {
    return this.#values.algPllCornersCollapsed.load();
  }

  set algPllCornersCollapsed(value: boolean | undefined) {
    this.#values.algPllCornersCollapsed.store(value);
  }

  get algPllEdgesCollapsed(): boolean | undefined {
    return this.#values.algPllEdgesCollapsed.load();
  }

  set algPllEdgesCollapsed(value: boolean | undefined) {
    this.#values.algPllEdgesCollapsed.store(value);
  }

  get buttonFooterSwapMode(): ButtonFooterSwapMode | undefined {
    return this.#values.buttonFooterSwapMode.load();
  }

  set buttonFooterSwapMode(value: ButtonFooterSwapMode | undefined) {
    this.#values.buttonFooterSwapMode.store(value);
  }

  get keyboardShortcutsMode(): KeyboardShortcutsMode | undefined {
    return this.#values.keyboardShortcutsMode.load();
  }

  set keyboardShortcutsMode(value: KeyboardShortcutsMode | undefined) {
    this.#values.keyboardShortcutsMode.store(value);
  }

  get lastScramble(): Move[] | undefined {
    return this.#values.lastScramble.load();
  }

  set lastScramble(value: Move[] | undefined) {
    this.#values.lastScramble.store(value);
  }

  get scramblerCubeScale(): number | undefined {
    return this.#values.scramblerCubeScale.load();
  }

  set scramblerCubeScale(value: number | undefined) {
    this.#values.scramblerCubeScale.store(value);
  }

  get scramblerTextScale(): number | undefined {
    return this.#values.scramblerTextScale.load();
  }

  set scramblerTextScale(value: number | undefined) {
    this.#values.scramblerTextScale.store(value);
  }

  get themeMode(): ThemeMode | undefined {
    return this.#values.themeMode.load();
  }

  set themeMode(value: ThemeMode | undefined) {
    this.#values.themeMode.store(value);
  }

  get timerDecimals(): TimerDecimals | undefined {
    return this.#values.timerDecimals.load();
  }

  set timerDecimals(value: TimerDecimals | undefined) {
    this.#values.timerDecimals.store(value);
  }

  get timerHideWhileRunning(): boolean | undefined {
    return this.#values.timerHideWhileRunning.load();
  }

  set timerHideWhileRunning(value: boolean | undefined) {
    this.#values.timerHideWhileRunning.store(value);
  }

  get timerHoldTimeSeconds(): number | undefined {
    return this.#values.timerHoldTimeSeconds.load();
  }

  set timerHoldTimeSeconds(value: number | undefined) {
    this.#values.timerHoldTimeSeconds.store(value);
  }

  get timerLayout(): TimerLayout | undefined {
    return this.#values.timerLayout.load();
  }

  set timerLayout(value: TimerLayout | undefined) {
    this.#values.timerLayout.store(value);
  }

  get timerRotation(): TimerRotation | undefined {
    return this.#values.timerRotation.load();
  }

  set timerRotation(value: TimerRotation | undefined) {
    this.#values.timerRotation.store(value);
  }

  get timerStartMode(): TimerStartMode | undefined {
    return this.#values.timerStartMode.load();
  }

  set timerStartMode(value: TimerStartMode | undefined) {
    this.#values.timerStartMode.store(value);
  }

  readonly #values: Readonly<{ [K in Key]: StateValue<K, Value<K>> }>;

  constructor(storage: Storage | undefined) {
    this.#values = Object.freeze({
      algOllCornersCollapsed: new StateValue(storage, Keys.algOllCornersCollapsed, isBoolean),
      algOllEdgesCollapsed: new StateValue(storage, Keys.algOllEdgesCollapsed, isBoolean),
      algorithmCubeScale: new StateValue(storage, Keys.algorithmCubeScale, isScalePercent),
      algorithmTextScale: new StateValue(storage, Keys.algorithmTextScale, isScalePercent),
      algPllCornersCollapsed: new StateValue(storage, Keys.algPllCornersCollapsed, isBoolean),
      algPllEdgesCollapsed: new StateValue(storage, Keys.algPllEdgesCollapsed, isBoolean),
      buttonFooterSwapMode: new StateValue(
        storage,
        Keys.buttonFooterSwapMode,
        isButtonFooterSwapMode,
      ),
      keyboardShortcutsMode: new StateValue(
        storage,
        Keys.keyboardShortcutsMode,
        isKeyboardShortcutsMode,
      ),
      lastScramble: new StateValue(storage, Keys.lastScramble, isMoveArray),
      scramblerCubeScale: new StateValue(storage, Keys.scramblerCubeScale, isScalePercent),
      scramblerTextScale: new StateValue(storage, Keys.scramblerTextScale, isScalePercent),
      themeMode: new StateValue(storage, Keys.themeMode, isThemeMode),
      timerDecimals: new StateValue(storage, Keys.timerDecimals, isTimerDecimals),
      timerHideWhileRunning: new StateValue(storage, Keys.timerHideWhileRunning, isBoolean),
      timerHoldTimeSeconds: new StateValue(storage, Keys.timerHoldTimeSeconds, isHoldTimeSeconds),
      timerLayout: new StateValue(storage, Keys.timerLayout, isTimerLayout),
      timerRotation: new StateValue(storage, Keys.timerRotation, isTimerRotation),
      timerStartMode: new StateValue(storage, Keys.timerStartMode, isTimerStartMode),
    });
  }
}

class StateValue<K extends Key, V extends Value<K>> {
  #cachedValue: undefined | V = undefined;
  readonly #isValueValid: ValueAsserter<V>;
  readonly #key: K;

  readonly #storage: Storage | undefined;

  constructor(storage: Storage | undefined, key: K, isValueValid: ValueAsserter<V>) {
    this.#storage = storage;
    this.#key = key;
    this.#isValueValid = isValueValid;
  }

  load(): undefined | V {
    const value = this.#loadJSON();
    if (value !== undefined && this.#isValueValid(value)) {
      this.#cachedValue = value;
      return value;
    }
    return this.#cachedValue;
  }

  store(value: undefined | V): void {
    if (value === undefined) {
      this.#cachedValue = undefined;
      this.#storage?.removeItem(this.#key);
    } else {
      this.#cachedValue = value;
      this.#storeJSON(value);
    }
  }

  #loadJSON(): unknown {
    const value = this.#storage?.getItem(this.#key) ?? undefined;
    if (value === undefined) {
      return undefined;
    }
    try {
      return JSON.parse(value);
    } catch {
      return undefined;
    }
  }

  #storeJSON(value: unknown): void {
    this.#storage?.setItem(this.#key, JSON.stringify(value));
  }
}

function getStorage(): Storage | undefined {
  try {
    return globalThis.localStorage;
  } catch (error) {
    console.warn("WARNING: unable to retrieve local storage:", error, "[wrnp5drhjn]");
    return undefined;
  }
}

function isBoolean(value: unknown): value is boolean {
  return typeof value === "boolean";
}

function isButtonFooterSwapMode(value: unknown): value is ButtonFooterSwapMode {
  return ["auto", "off", "on"].includes(value as string);
}

function isHoldTimeSeconds(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 10;
}

function isKeyboardShortcutsMode(value: unknown): value is KeyboardShortcutsMode {
  return ["auto", "off", "on"].includes(value as string);
}

function isMoveArray(value: unknown): value is Move[] {
  return Array.isArray(value) && value.every(item => isMove(item));
}

function isScalePercent(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 1 && value <= 999_999;
}

function isThemeMode(value: unknown): value is ThemeMode {
  return ["auto", "dark", "light"].includes(value as string);
}

function isTimerDecimals(value: unknown): value is TimerDecimals {
  return [0, 1, 2, 3].includes(value as number);
}

function isTimerLayout(value: unknown): value is TimerLayout {
  return ["auto", "minimal", "pads"].includes(value as string);
}

function isTimerRotation(value: unknown): value is TimerRotation {
  return [0, 90, 180, 270].includes(value as number);
}

function isTimerStartMode(value: unknown): value is TimerStartMode {
  return ["hold", "instant"].includes(value as string);
}

export const state: State = new StateImpl(getStorage());
