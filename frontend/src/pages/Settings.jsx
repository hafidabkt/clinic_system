import { Box, Typography, Grid, Paper } from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import SecurityIcon from "@mui/icons-material/Security";
import SettingsSuggestIcon from "@mui/icons-material/SettingsSuggest";
import { useNavigate } from "react-router-dom";

export default function Settings() {
  const navigate = useNavigate();

  const items = [
    {
      title: "Profile",
      desc: "Name, email, role",
      icon: <PersonIcon />,
      path: "/dashboard/settings/profile",
    },
    {
      title: "Security",
      desc: "Password management",
      icon: <SecurityIcon />,
      path: "/dashboard/settings/security",
    },
    // {
    //   title: "System",
    //   desc: "Theme, language, notifications, auto logout",
    //   icon: <SettingsSuggestIcon />,
    //   path: "/dashboard/settings/system",
    // },
  ];

  return (
    <Box>
      <Typography sx={styles.title}>Settings</Typography>

      <Grid container spacing={2}>
        {items.map((item, i) => (
          <Grid item xs={12} md={6} key={i}>
            <Paper sx={styles.card} onClick={() => navigate(item.path)}>
              <Box sx={styles.row}>
                <Box sx={styles.icon}>{item.icon}</Box>

                <Box>
                  <Typography sx={styles.cardTitle}>
                    {item.title}
                  </Typography>
                  <Typography sx={styles.cardDesc}>
                    {item.desc}
                  </Typography>
                </Box>
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

/* ===== STYLES ===== */
const styles = {
  title: {
    fontSize: "18px",
    fontWeight: 700,
    marginBottom: "16px",
    color: "#0f172a",
  },

  card: {
    padding: "16px",
    borderRadius: "14px",
    cursor: "pointer",
    border: "1px solid #e2e8f0",
    boxShadow: "0 4px 10px rgba(0,0,0,0.05)",
    "&:hover": {
      transform: "translateY(-2px)",
      transition: "0.2s",
    },
  },

  row: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },

  icon: {
    color: "#0ea5a4",
    fontSize: "26px",
  },

  cardTitle: {
    fontSize: "14px",
    fontWeight: 700,
  },

  cardDesc: {
    fontSize: "12px",
    color: "#64748b",
  },
};