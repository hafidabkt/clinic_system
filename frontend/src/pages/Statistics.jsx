import { useEffect, useState } from "react";
import { Box, Grid, Typography, Pagination } from "@mui/material";
import PeopleIcon from "@mui/icons-material/People";
import ScienceIcon from "@mui/icons-material/Science";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

import api from "../services/api";

/* ================= PAGE ================= */
export default function Statistics() {
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activityPage, setActivityPage] = useState(1);
  const pageSize = 3;

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);

      const [statsRes, actRes, alertRes] = await Promise.all([
        api.get("/statistics/dashboard/stats"),
        api.get("/statistics/dashboard/activity"),
        api.get("/statistics/dashboard/alerts"),
      ]);

      setStats(statsRes.data);
      setActivities(actRes.data || []);
      setAlerts(alertRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !stats) {
    return <Typography sx={styles.loading}>Loading dashboard...</Typography>;
  }

  /* ================= PAGINATION ================= */
  const start = (activityPage - 1) * pageSize;
  const visibleActivities = activities.slice(start, start + pageSize);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>

      {/* ================= TOP ROW ================= */}
      <Grid container spacing={2}>

        {/* LEFT: KPIs */}
        <Grid item xs={12} md={7}>
          <Box sx={styles.panel}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <StatCard label="Patients" value={stats.total_patients} icon={<PeopleIcon />} />
              </Grid>

              <Grid item xs={12} md={4}>
                <StatCard label="Diagnoses" value={stats.total_diagnoses} icon={<ScienceIcon />} />
              </Grid>

              <Grid item xs={12} md={4}>
                <StatCard label="Validated" value={stats.validated_diagnoses} icon={<CheckCircleIcon />} />
              </Grid>
            </Grid>
          </Box>
        </Grid>

        {/* RIGHT: ALERTS */}
        <Grid item xs={12} md={3}>
          <Box sx={styles.panel}>
            <Typography sx={styles.sectionTitle}>Alerts</Typography>

            {alerts.length === 0 ? (
              <Typography sx={styles.empty}>No alerts</Typography>
            ) : (
              alerts.map((a, i) => (
                <Box key={i} sx={styles.alertItem}>
                  <WarningAmberIcon sx={styles.alertIcon} />
                  <Typography sx={styles.alertText}>{a.message}</Typography>
                </Box>
              ))
            )}
          </Box>
        </Grid>

      </Grid>

      {/* ================= ACTIVITY ================= */}
      <Box sx={styles.panel}>
        <Typography sx={styles.sectionTitle}>Recent Activity</Typography>

        {visibleActivities.length === 0 ? (
          <Typography sx={styles.empty}>No recent activity</Typography>
        ) : (
          visibleActivities.map((a, i) => (
            <Box key={i} sx={styles.activityCard}>
              <Box sx={styles.timelineDot} />
              <Box>
                <Typography sx={styles.activityText}>{a.message}</Typography>
                <Typography sx={styles.time}>{a.time}</Typography>
              </Box>
            </Box>
          ))
        )}

        {/* ================= PAGINATION ================= */}
        <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
          <Pagination
            count={Math.ceil(activities.length / pageSize)}
            page={activityPage}
            onChange={(e, value) => setActivityPage(value)}
            color="primary"
            size="small"
          />
        </Box>
      </Box>

    </Box>
  );
}

/* ================= CARD ================= */
const StatCard = ({ label, value, icon }) => (
  <Box sx={styles.card}>
    <Box sx={styles.cardTop}>
      <Box sx={styles.icon}>{icon}</Box>
      <Typography sx={styles.label}>{label}</Typography>
    </Box>
    <Typography sx={styles.value}>{value}</Typography>
  </Box>
);

/* ================= STYLES ================= */
const styles = {
  loading: {
    fontSize: "13px",
    color: "#64748b",
    mt: 2,
  },

  panel: {
    background: "#fff",
    borderRadius: "16px",
    padding: "16px",
    border: "1px solid #e2e8f0",
    boxShadow: "0 6px 18px rgba(15, 23, 42, 0.06)",
  },

  rolePanel: {
    background: "#fff",
    borderRadius: "16px",
    padding: "16px",
    border: "1px solid #e2e8f0",
    boxShadow: "0 6px 18px rgba(15, 23, 42, 0.06)",
    height: "100%",
    display: "flex",
    flexDirection: "column",
  },

  roleBox: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "12px",
    background: "linear-gradient(135deg,#0ea5a4,#14b8a6)",
    minHeight: "120px",
  },

  roleText: {
    fontSize: "16px",
    fontWeight: 700,
    color: "#fff",
    letterSpacing: "1px",
  },

  card: {
    padding: "14px",
    borderRadius: "14px",
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    boxShadow: "0 2px 8px rgba(15, 23, 42, 0.05)",
  },

  cardTop: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  icon: {
    color: "#0f766e",
  },

  label: {
    fontSize: "12px",
    color: "#64748b",
  },

  value: {
    fontSize: "22px",
    fontWeight: 700,
    marginTop: "6px",
    color: "#0f172a",
  },

  sectionTitle: {
    fontSize: "13px",
    fontWeight: 600,
    marginBottom: "12px",
    color: "#334155",
  },

  activityCard: {
    display: "flex",
    gap: "10px",
    padding: "10px",
    borderRadius: "10px",
    background: "#f8fafc",
    marginBottom: "8px",
    border: "1px solid #eef2f7",
  },

  timelineDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    backgroundColor: "#0ea5a4",
    marginTop: "6px",
  },

  activityText: {
    fontSize: "12px",
    color: "#0f172a",
  },

  time: {
    fontSize: "10px",
    color: "#64748b",
    marginTop: "3px",
  },

  alertItem: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "9px",
    background: "#fff7ed",
    borderRadius: "10px",
    marginBottom: "8px",
    border: "1px solid #ffedd5",
  },

  alertIcon: {
    fontSize: 18,
    color: "#c2410c",
  },

  alertText: {
    fontSize: "12px",
    color: "#9a3412",
  },

  empty: {
    fontSize: "12px",
    color: "#94a3b8",
    fontStyle: "italic",
  },
};