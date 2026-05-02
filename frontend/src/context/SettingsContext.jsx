import { createContext, useContext, useEffect, useState } from "react";

const SettingsContext = createContext();

const defaultSettings = {
  theme: "light",
  language: "en",
  autoLogout: 15,
};

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(defaultSettings);

  // Load settings from localStorage safely
  useEffect(() => {
    try {
      const saved = localStorage.getItem("settings");

      if (saved) {
        const parsed = JSON.parse(saved);

        setSettings((prev) => ({
          ...prev,
          ...parsed,
        }));
      }
    } catch (error) {
      console.warn("⚠️ Invalid settings in localStorage, reset applied");
      localStorage.removeItem("settings");
    }
  }, []);

  // Update settings (partial update safe)
  const updateSettings = (newSettings) => {
    setSettings((prev) => {
      const updated = {
        ...prev,
        ...newSettings,
      };

      localStorage.setItem("settings", JSON.stringify(updated));

      return updated;
    });
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);

  if (!context) {
    throw new Error("useSettings must be used inside SettingsProvider");
  }

  return context;
};