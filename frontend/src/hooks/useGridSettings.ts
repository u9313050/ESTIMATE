import { useEffect, useState } from "react";
import { readCachedSettings, settingsChangedEventName, type SystemSettings } from "../services/settingsService";

export function useGridSettings() {
  const [settings, setSettings] = useState<SystemSettings>(() => readCachedSettings());

  useEffect(() => {
    const synchronize = (event: Event) => {
      const changedEvent = event as CustomEvent<SystemSettings>;
      setSettings(changedEvent.detail ?? readCachedSettings());
    };

    window.addEventListener(settingsChangedEventName, synchronize);
    return () => window.removeEventListener(settingsChangedEventName, synchronize);
  }, []);

  return settings;
}
