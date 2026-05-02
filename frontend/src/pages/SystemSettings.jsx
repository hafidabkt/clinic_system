import {
  Box,
  Typography,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
} from "@mui/material";
import { useSettings } from "../context/SettingsContext";

export default function SystemSettings() {
  const { settings, updateSettings } = useSettings();

  return (
    <Box>
      <Typography sx={styles.title}>System Settings</Typography>

      <Box sx={styles.card}>

        {/* THEME */}
        <Typography sx={styles.label}>Theme</Typography>
        <Select
          fullWidth
          value={settings.theme}
          onChange={(e) =>
            updateSettings({ ...settings, theme: e.target.value })
          }
          sx={{ mb: 2 }}
        >
          <MenuItem value="light">Light</MenuItem>
          <MenuItem value="dark">Dark</MenuItem>
        </Select>

        {/* LANGUAGE */}
        <Typography sx={styles.label}>Language</Typography>
        <Select
          fullWidth
          value={settings.language}
          onChange={(e) =>
            updateSettings({ ...settings, language: e.target.value })
          }
          sx={{ mb: 2 }}
        >
          <MenuItem value="fr">Français</MenuItem>
          <MenuItem value="en">English</MenuItem>
          <MenuItem value="ar">العربية</MenuItem>
        </Select>

        {/* AUTO LOGOUT */}
        <Typography sx={styles.label}>Auto Logout (minutes)</Typography>
        <Select
          fullWidth
          value={settings.autoLogout}
          onChange={(e) =>
            updateSettings({ ...settings, autoLogout: e.target.value })
          }
          sx={{ mb: 2 }}
        >
          <MenuItem value={5}>5</MenuItem>
          <MenuItem value={15}>15</MenuItem>
          <MenuItem value={30}>30</MenuItem>
          <MenuItem value={60}>60</MenuItem>
        </Select>

        {/* NOTIFICATIONS (optional toggle) */}
        <FormControlLabel
          control={<Switch defaultChecked />}
          label="Enable Notifications"
        />
      </Box>
    </Box>
  );
}

const styles = {
  title: {
    fontSize: "18px",
    fontWeight: 700,
    marginBottom: "16px",
  },

  card: {
    background: "#fff",
    padding: "20px",
    borderRadius: "16px",
    border: "1px solid #e2e8f0",
  },

  label: {
    fontSize: "13px",
    fontWeight: 600,
    marginTop: "10px",
    marginBottom: "5px",
  },
};