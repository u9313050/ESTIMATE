import { getJson, putJson } from "./apiClient";
import { normalizeThemeColor, type ThemeColor } from "./themeService";

export type SystemSettings = {
  companyName: string;
  businessNo: string;
  ceoName: string;
  companyTel: string;
  companyFax: string;
  companyEmail: string;
  companyAddress: string;
  companyLogoDataUrl: string;
  estimateValidityText: string;
  estimatePrefix: string;
  estimateDateFormat: string;
  estimateStartNo: number;
  taxRate: number;
  useVat: boolean;
  defaultCurrency: string;
  themeColor: ThemeColor;
  fontFamily: string;
  baseFontSize: number;
  titleFontSize: number;
  gridFontSize: number;
  buttonFontSize: number;
  lineHeight: number;
  gridHeaderColor: string;
  gridSelectedRowColor: string;
  disabledFieldColor: string;
  gridPageSize: number;
  gridRowHeight: number;
  gridHeaderHeight: number;
  gridShowFilterRow: boolean;
  gridAllowSorting: boolean;
};

export const settingsStorageKey = "estimate-manager-settings";
export const settingsChangedEventName = "estimate-manager-settings-changed";

export const defaultSettings: SystemSettings = {
  companyName: "MPLS",
  businessNo: "",
  ceoName: "",
  companyTel: "",
  companyFax: "",
  companyEmail: "",
  companyAddress: "",
  companyLogoDataUrl: "",
  estimateValidityText: "발행일로부터 2주",
  estimatePrefix: "EST",
  estimateDateFormat: "YYYYMMDD",
  estimateStartNo: 1,
  taxRate: 10,
  useVat: true,
  defaultCurrency: "KRW",
  themeColor: "#14535a",
  fontFamily: "Pretendard, Noto Sans KR, Arial, sans-serif",
  baseFontSize: 14,
  titleFontSize: 24,
  gridFontSize: 13,
  buttonFontSize: 14,
  lineHeight: 1.5,
  gridHeaderColor: "#e8f0f2",
  gridSelectedRowColor: "#fff7cc",
  disabledFieldColor: "#f3f4f6",
  gridPageSize: 20,
  gridRowHeight: 34,
  gridHeaderHeight: 36,
  gridShowFilterRow: false,
  gridAllowSorting: false
};

export function normalizeSettings(settings: Partial<SystemSettings> | null | undefined): SystemSettings {
  const nextSettings = {
    ...defaultSettings,
    ...(settings ?? {})
  };

  return {
    ...nextSettings,
    estimateStartNo: Number(nextSettings.estimateStartNo || defaultSettings.estimateStartNo),
    taxRate: Number(nextSettings.taxRate ?? defaultSettings.taxRate),
    useVat: Boolean(nextSettings.useVat),
    themeColor: normalizeThemeColor(nextSettings.themeColor),
    baseFontSize: Number(nextSettings.baseFontSize || defaultSettings.baseFontSize),
    titleFontSize: Number(nextSettings.titleFontSize || defaultSettings.titleFontSize),
    gridFontSize: Number(nextSettings.gridFontSize || defaultSettings.gridFontSize),
    buttonFontSize: Number(nextSettings.buttonFontSize || defaultSettings.buttonFontSize),
    lineHeight: Number(nextSettings.lineHeight || defaultSettings.lineHeight),
    gridPageSize: Number(nextSettings.gridPageSize || defaultSettings.gridPageSize),
    gridRowHeight: Number(nextSettings.gridRowHeight || defaultSettings.gridRowHeight),
    gridHeaderHeight: Number(nextSettings.gridHeaderHeight || defaultSettings.gridHeaderHeight),
    gridShowFilterRow: Boolean(nextSettings.gridShowFilterRow),
    gridAllowSorting: Boolean(nextSettings.gridAllowSorting)
  };
}

export function cacheSettings(settings: SystemSettings) {
  window.localStorage.setItem(settingsStorageKey, JSON.stringify(settings));
}

export function readCachedSettings(): SystemSettings {
  try {
    return normalizeSettings(JSON.parse(window.localStorage.getItem(settingsStorageKey) ?? "{}"));
  } catch {
    return defaultSettings;
  }
}

export function notifySettingsChanged(settings: SystemSettings) {
  window.dispatchEvent(new CustomEvent(settingsChangedEventName, { detail: settings }));
}

export async function fetchSettings(): Promise<SystemSettings> {
  const response = await getJson<SystemSettings>("/settings");
  const settings = normalizeSettings(response.data);
  cacheSettings(settings);
  return settings;
}

export async function saveSettings(settings: SystemSettings): Promise<SystemSettings> {
  const response = await putJson<SystemSettings, SystemSettings>("/settings", normalizeSettings(settings));
  const savedSettings = normalizeSettings(response.data);
  cacheSettings(savedSettings);
  notifySettingsChanged(savedSettings);
  return savedSettings;
}
