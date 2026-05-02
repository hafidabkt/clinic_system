import { Box, Typography, TextField, Button } from "@mui/material";
import { useState } from "react";
import api from "../services/api";

export default function SecuritySettings() {
  const [form, setForm] = useState({
    current: "",
    new: "",
    confirm: "",
  });

  const handleChangePassword = async () => {
    if (form.new !== form.confirm) {
      alert("Passwords do not match");
      return;
    }

    try {
      // 1. get current user
      const me = await api.get("/users/me");

      // 2. send update request
      await api.put(`/users/${me.data.id}`, {
        password: form.new,
      });

      alert("Password updated successfully");

      setForm({
        current: "",
        new: "",
        confirm: "",
      });
    } catch (err) {
      console.error(err);
      alert("Password update failed");
    }
  };

  return (
    <Box>
      <Typography sx={styles.title}>Security Settings</Typography>

      <Box sx={styles.card}>

        <TextField
          fullWidth
          type="password"
          label="Current Password"
          sx={{ mb: 2 }}
          value={form.current}
          onChange={(e) =>
            setForm({ ...form, current: e.target.value })
          }
        />

        <TextField
          fullWidth
          type="password"
          label="New Password"
          sx={{ mb: 2 }}
          value={form.new}
          onChange={(e) =>
            setForm({ ...form, new: e.target.value })
          }
        />

        <TextField
          fullWidth
          type="password"
          label="Confirm Password"
          sx={{ mb: 2 }}
          value={form.confirm}
          onChange={(e) =>
            setForm({ ...form, confirm: e.target.value })
          }
        />

        <Button
          variant="contained"
          onClick={handleChangePassword}
          sx={styles.btn}
        >
          Update Password
        </Button>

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

  btn: {
    background: "#0ea5a4",
    "&:hover": { background: "#0f766e" },
  },
};