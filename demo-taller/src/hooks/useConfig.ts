import { useEffect, useState } from "react";
import { DEFAULT_CONFIG, hasAdminParam, loadConfig, readConfigFromURL, saveConfig, type ShopConfig } from "../lib/config";

export function useConfig() {
  const [config, setConfig] = useState<ShopConfig>(() => loadConfig());
  const [ready, setReady] = useState(false);
  const [adminMode, setAdminMode] = useState<boolean>(() => hasAdminParam());

  useEffect(() => {
    const fromUrl = readConfigFromURL();
    if (Object.keys(fromUrl).length) {
      setConfig((prev) => ({ ...prev, ...fromUrl }));
    }
  }, []);

  useEffect(() => {
    saveConfig(config);
  }, [config]);

  useEffect(() => {
    setReady(true);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setAdminMode((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const updateConfig = (patch: Partial<ShopConfig>) => {
    setConfig((prev) => {
      const next = { ...prev, ...patch };
      saveConfig(next);
      return next;
    });
  };

  const resetConfig = () => {
    setConfig(DEFAULT_CONFIG);
    saveConfig(DEFAULT_CONFIG);
  };

  return { config, updateConfig, resetConfig, ready, adminMode };
}
