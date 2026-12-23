import { isMove, type Move } from "../cube";

export type KeyboardShortcutsMode = "auto" | "off" | "on";

export interface State {
  algOllCornersCollapsed: boolean | undefined;
  algOllEdgesCollapsed: boolean | undefined;
  algorithmCubeScale: number | undefined;
  algorithmTextScale: number | undefined;
  algPllCornersCollapsed: boolean | undefined;
  algPllEdgesCollapsed: boolean | undefined;
  keyboardShortcutsMode: KeyboardShortcutsMode | undefined;
  lastScramble: Move[] | undefined;
  scramblerCubeScale: number | undefined;
  scramblerTextScale: number | undefined;
  themeMode: ThemeMode | undefined;
}

export type ThemeMode = "auto" | "dark" | "light";

const Keys = Object.freeze({
  algOllCornersCollapsed: "algOllCornersCollapsed",
  algOllEdgesCollapsed: "algOllEdgesCollapsed",
  algorithmCubeScale: "algorithmCubeScale",
  algorithmTextScale: "algorithmTextScale",
  algPllCornersCollapsed: "algPllCornersCollapsed",
  algPllEdgesCollapsed: "algPllEdgesCollapsed",
  keyboardShortcutsMode: "keyboardShortcutsMode",
  lastScramble: "lastScramble",
  scramblerCubeScale: "scramblerCubeScale",
  scramblerTextScale: "scramblerTextScale",
  themeMode: "themeMode",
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

  readonly #values: Readonly<{ [K in Key]: StateValue<K, Value<K>> }>;

  constructor(storage: Storage | undefined) {
    this.#values = Object.freeze({
      algOllCornersCollapsed: new StateValue(storage, Keys.algOllCornersCollapsed, isBoolean),
      algOllEdgesCollapsed: new StateValue(storage, Keys.algOllEdgesCollapsed, isBoolean),
      algorithmCubeScale: new StateValue(storage, Keys.algorithmCubeScale, isScalePercent),
      algorithmTextScale: new StateValue(storage, Keys.algorithmTextScale, isScalePercent),
      algPllCornersCollapsed: new StateValue(storage, Keys.algPllCornersCollapsed, isBoolean),
      algPllEdgesCollapsed: new StateValue(storage, Keys.algPllEdgesCollapsed, isBoolean),
      keyboardShortcutsMode: new StateValue(
        storage,
        Keys.keyboardShortcutsMode,
        isKeyboardShortcutsMode,
      ),
      lastScramble: new StateValue(storage, Keys.lastScramble, isMoveArray),
      scramblerCubeScale: new StateValue(storage, Keys.scramblerCubeScale, isScalePercent),
      scramblerTextScale: new StateValue(storage, Keys.scramblerTextScale, isScalePercent),
      themeMode: new StateValue(storage, Keys.themeMode, isThemeMode),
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

export const state: State = new StateImpl(getStorage());
