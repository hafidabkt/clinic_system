import { Box, Typography } from "@mui/material";
import Sidebar from "../components/Sidebar";
import { Outlet } from "react-router-dom";

/* 👇 IMPORT YOUR IMAGE */
import heroImage from "../assets/hero.png";

/* ===== Page Wrapper with HERO IMAGE ===== */
export const PageWrapper = ({ title, children }) => (
  <Box sx={styles.pageWrapper}>
    {/* HERO */}
    <Box sx={styles.hero}>
      <Box sx={styles.overlay}>
        <Typography sx={styles.heroTitle}>{title}</Typography>
        <Typography sx={styles.heroSubtitle}>
          Manage your clinic with precision and clarity
        </Typography>
      </Box>
    </Box>

    {/* CONTENT */}
    <Box sx={styles.card}>{children}</Box>
  </Box>
);

export default function Dashboard() {
  return (
    <Box sx={styles.layout}>
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <Box sx={styles.content}>
        <Outlet />
      </Box>
    </Box>
  );
}

/* ===== STYLES ===== */
const styles = {
  layout: {
    display: "flex",
    height: "100vh",
    backgroundColor: "#f1f5f9",
  },

  content: {
    flex: 1,
    padding: "30px",
    overflowY: "auto",
  },

  pageWrapper: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },

  hero: {
    height: "180px",
    borderRadius: "18px",
    backgroundImage: `url(${heroImage})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    position: "relative",
    overflow: "hidden",
  },

  overlay: {
    position: "absolute",
    inset: 0,
    background:
      "linear-gradient(90deg, rgba(0,0,0,0.65), rgba(0,0,0,0.25))",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    padding: "20px",
  },

  heroTitle: {
    color: "#ffffff",
    fontSize: "24px",
    fontWeight: 600,
  },

  heroSubtitle: {
    color: "#e2e8f0",
    fontSize: "14px",
    marginTop: "5px",
  },

  card: {
    backgroundColor: "#ffffff",
    borderRadius: "18px",
    padding: "25px",
    boxShadow: "0 8px 25px rgba(0,0,0,0.06)",
    border: "1px solid #e2e8f0",
  },
};