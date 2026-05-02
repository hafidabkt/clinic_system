import { Box, Typography, Divider, Chip } from "@mui/material";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import CodeIcon from "@mui/icons-material/Code";
import ScienceIcon from "@mui/icons-material/Science";

export default function About() {
  return (
    <Box sx={styles.container}>

      {/* HEADER */}
      <Box sx={styles.header}>
        <LocalHospitalIcon sx={styles.icon} />
        <Typography sx={styles.title}>
          Clinic Management System
        </Typography>
      </Box>

      <Typography sx={styles.subtitle}>
        AI-powered platform for managing patients, OCT diagnosis, and clinical workflows
      </Typography>

      <Divider sx={{ my: 2 }} />

      {/* INFO SECTION */}
      <Box sx={styles.card}>
        <Typography sx={styles.sectionTitle}>About the Project</Typography>

        <Typography sx={styles.text}>
          This system is designed to help medical staff manage patients,
          analyze OCT scans, and generate AI-assisted diagnoses with explainability.
        </Typography>
      </Box>

      {/* TECH STACK */}
      <Box sx={styles.card}>
        <Typography sx={styles.sectionTitle}>Tech Stack</Typography>

        <Box sx={styles.chips}>
          <Chip icon={<CodeIcon />} label="React + Vite" />
          <Chip icon={<ScienceIcon />} label="FastAPI" />
          <Chip label="PyTorch" />
          <Chip label="Material UI" />
          <Chip label="SQLite / PostgreSQL" />
        </Box>
      </Box>

      {/* VERSION */}
      <Box sx={styles.card}>
        <Typography sx={styles.sectionTitle}>Version</Typography>
        <Typography sx={styles.text}>
          v1.0.0 — Final Year Project (PFE)
        </Typography>
      </Box>

    </Box>
  );
}

/* ================= STYLES ================= */
const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },

  header: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  icon: {
    fontSize: "30px",
    color: "#0ea5a4",
  },

  title: {
    fontSize: "22px",
    fontWeight: 700,
    color: "#0f172a",
  },

  subtitle: {
    fontSize: "13px",
    color: "#64748b",
    marginTop: "-5px",
  },

  card: {
    background: "#fff",
    padding: "18px",
    borderRadius: "14px",
    border: "1px solid #e2e8f0",
    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
  },

  sectionTitle: {
    fontSize: "14px",
    fontWeight: 700,
    marginBottom: "8px",
    color: "#0f172a",
  },

  text: {
    fontSize: "13px",
    color: "#475569",
    lineHeight: "1.6",
  },

  chips: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
    marginTop: "10px",
  },
};