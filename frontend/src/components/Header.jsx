import { Box, Typography } from "@mui/material";

export default function Header({ title, subtitle }) {
  return (
    <Box sx={styles.wrapper}>
      <Typography sx={styles.title}>{title}</Typography>
      <Typography sx={styles.subtitle}>{subtitle}</Typography>
    </Box>
  );
}

const styles = {
  wrapper: {
    marginBottom: "14px",
  },

  title: {
    fontSize: "18px",   // 👈 BALANCED (important fix)
    fontWeight: 600,
    color: "#111827",
    letterSpacing: "0.2px",
  },

  subtitle: {
    fontSize: "13px",   // 👈 readable but soft
    color: "#6b7280",
    marginTop: "4px",
  },
};