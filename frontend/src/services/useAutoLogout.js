import { useEffect } from "react";
import { useSettings } from "../context/SettingsContext";

export default function useAutoLogout() {
  const { settings } = useSettings();

  useEffect(() => {
    const timeout = settings.autoLogout * 60 * 1000;

    const timer = setTimeout(() => {
      localStorage.removeItem("token");
      window.location.href = "/";
    }, timeout);

    return () => clearTimeout(timer);
  }, [settings.autoLogout]);
}