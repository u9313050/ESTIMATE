export type ThemeColor = string;

const settingsStorageKey = "estimate-manager-settings";

const defaultThemeColor = "#14535a";

const isHexColor = (value: unknown): value is string => {
  return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value);
};

const clamp = (value: number) => Math.min(255, Math.max(0, Math.round(value)));

const hexToRgb = (hex: string) => {
  const normalized = hex.replace("#", "");
  return {
    r: parseInt(normalized.slice(0, 2), 16),
    g: parseInt(normalized.slice(2, 4), 16),
    b: parseInt(normalized.slice(4, 6), 16)
  };
};

const rgbToHex = (r: number, g: number, b: number) => {
  return `#${[r, g, b].map((value) => clamp(value).toString(16).padStart(2, "0")).join("")}`;
};

const mix = (hex: string, target: string, amount: number) => {
  const sourceRgb = hexToRgb(hex);
  const targetRgb = hexToRgb(target);

  return rgbToHex(
    sourceRgb.r + (targetRgb.r - sourceRgb.r) * amount,
    sourceRgb.g + (targetRgb.g - sourceRgb.g) * amount,
    sourceRgb.b + (targetRgb.b - sourceRgb.b) * amount
  );
};

export const normalizeThemeColor = (value: unknown): ThemeColor => {
  const presetMap: Record<string, string> = {
    teal: "#14535a",
    blue: "#1d4ed8",
    gray: "#475569"
  };

  if (typeof value === "string" && presetMap[value]) {
    return presetMap[value];
  }

  return isHexColor(value) ? value : defaultThemeColor;
};

export const applyThemeColor = (themeColor: unknown) => {
  const normalized = normalizeThemeColor(themeColor);
  const style = document.body.style;

  style.setProperty("--color-primary", normalized);
  style.setProperty("--color-primary-hover", mix(normalized, "#000000", 0.18));
  style.setProperty("--color-accent", mix(normalized, "#ffffff", 0.28));
  style.setProperty("--color-heading", mix(normalized, "#000000", 0.08));
  style.setProperty("--color-workbench-background", mix(normalized, "#ffffff", 0.9));
  style.setProperty("--color-tab-background", mix(normalized, "#ffffff", 0.72));
  style.setProperty("--color-tab-surface", mix(normalized, "#ffffff", 0.86));
  style.setProperty("--color-tab-active", mix(normalized, "#fff8e8", 0.82));
  style.setProperty("--color-action-background", mix(normalized, "#ffffff", 0.88));
  style.setProperty("--color-action-border", mix(normalized, "#ffffff", 0.62));
  style.setProperty("--color-panel-border", mix(normalized, "#ffffff", 0.78));
  style.setProperty("--color-panel-divider", mix(normalized, "#ffffff", 0.84));
  style.setProperty("--color-panel-soft", mix(normalized, "#ffffff", 0.96));
  style.setProperty("--login-panel-accent", `linear-gradient(90deg, ${normalized}, ${mix(normalized, "#ffffff", 0.28)} 52%, ${mix(normalized, "#000000", 0.24)})`);
};

export const applyDisplaySettings = (settings: Record<string, unknown>) => {
  applyThemeColor(settings.themeColor);
  const style = document.documentElement.style;
  const text = (key: string, fallback: string) => typeof settings[key] === "string" && settings[key] ? String(settings[key]) : fallback;
  const number = (key: string, fallback: number, min: number, max: number) => {
    const value = Number(settings[key]);
    return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
  };

  style.setProperty("--font-family-base", text("fontFamily", '"Pretendard", "Noto Sans KR", Arial, sans-serif'));
  style.setProperty("--font-size-base", `${number("baseFontSize", 14, 11, 20)}px`);
  style.setProperty("--font-size-title", `${number("titleFontSize", 24, 16, 36)}px`);
  style.setProperty("--font-size-grid", `${number("gridFontSize", 13, 11, 18)}px`);
  style.setProperty("--font-size-button", `${number("buttonFontSize", 14, 11, 18)}px`);
  style.setProperty("--line-height-base", String(number("lineHeight", 1.5, 1.1, 2.2)));
  style.setProperty("--grid-header-color", text("gridHeaderColor", "#e8f0f2"));
  style.setProperty("--grid-selected-row-color", text("gridSelectedRowColor", "#fff7cc"));
  style.setProperty("--disabled-field-color", text("disabledFieldColor", "#f3f4f6"));
  style.setProperty("--grid-row-height", `${number("gridRowHeight", 34, 24, 56)}px`);
  style.setProperty("--grid-header-height", `${number("gridHeaderHeight", 36, 26, 64)}px`);
};

export const applyStoredThemeColor = () => {
  const saved = window.localStorage.getItem(settingsStorageKey);

  if (!saved) {
    applyDisplaySettings({ themeColor: "teal" });
    return;
  }

  try {
    applyDisplaySettings(JSON.parse(saved) as Record<string, unknown>);
  } catch {
    applyDisplaySettings({ themeColor: "teal" });
  }
};
