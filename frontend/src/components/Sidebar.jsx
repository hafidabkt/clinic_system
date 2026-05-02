import { useState } from "react";
import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton,
  Typography,
  Divider,
} from "@mui/material";
import ContentPasteOutlinedIcon from '@mui/icons-material/ContentPasteOutlined';
import PeopleOutlineOutlinedIcon from '@mui/icons-material/PeopleOutlineOutlined';
import Person2OutlinedIcon from '@mui/icons-material/Person2Outlined';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import MenuIcon from "@mui/icons-material/Menu";
import DashboardIcon from "@mui/icons-material/Dashboard";
import PeopleIcon from "@mui/icons-material/People";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import ScienceIcon from "@mui/icons-material/Science";
import SettingsIcon from "@mui/icons-material/Settings";
import InfoIcon from "@mui/icons-material/Info";
import LogoutIcon from "@mui/icons-material/Logout";

import { Link, useNavigate, useLocation } from "react-router-dom";

/* ===== MENU ===== */
const menuItems = [
  {
    text: "Dashboard",
    icon: <HomeRoundedIcon />,
    path: "/dashboard",
  },
  {
    text: "Users",
    icon: <Person2OutlinedIcon/>,
    path: "/dashboard/users",
    adminOnly: true,
  },
  {
    text: "Patients",
    icon: <PeopleOutlineOutlinedIcon />,
    path: "/dashboard/patients",
  },
  {
    text: "Diagnosis",
    icon: <ContentPasteOutlinedIcon  />, // 👈 AI / OCT analysis (important for your project)
    path: "/dashboard/diagnosis",
  },
  {
    text: "Settings",
    icon: <SettingsIcon />,
    path: "/dashboard/settings",
  },
  {
    text: "About",
    icon: <InfoIcon />,
    path: "/dashboard/about",
  },
];

export default function Sidebar() {
  const [open, setOpen] = useState(true);

  // const [username] = useState(() => localStorage.getItem("username") || "");
  const [role] = useState(() => localStorage.getItem("role") || "");

  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: open ? 250 : 70,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: open ? 250 : 70,
          transition: "0.3s",
          backgroundColor: "#0f172a",
          color: "#e5e7eb",
          borderRight: "1px solid rgba(255,255,255,0.05)",
        },
      }}
    >
      {/* HEADER */}
      <Box sx={styles.header}>
        {open && <Typography sx={styles.logo}>Clinic AI</Typography>}

        <IconButton onClick={() => setOpen(!open)} sx={{ color: "#e5e7eb" }}>
          <MenuIcon />
        </IconButton>
      </Box>

      <Divider sx={{ borderColor: "rgba(255,255,255,0.08)" }} />

      {/* PROFILE
      {open && (
        <Box sx={styles.profile}>
          <Typography sx={styles.name}>
            {username ? `Dr. ${username}` : "Doctor Panel"}
          </Typography>

          <Typography sx={styles.role}>
            {role ? role.toUpperCase() : "CLINIC USER"}
          </Typography>
        </Box>
      )} */}

      <Divider sx={{ borderColor: "rgba(255,255,255,0.08)" }} />

      {/* MENU */}
      <List sx={{ mt: 1 }}>
        {menuItems
          .filter((item) => !(item.adminOnly && role !== "admin"))
          .map((item) => {
            const active = location.pathname === item.path;

            return (
              <ListItemButton
                key={item.text}
                component={Link}
                to={item.path}
                sx={{
                  ...styles.item,
                  justifyContent: open ? "flex-start" : "center",
                  backgroundColor: active
                    ? "rgba(14,165,164,0.15)"
                    : "transparent",
                  borderLeft: active
                    ? "3px solid #0ea5a4"
                    : "3px solid transparent",
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: open ? 2 : 0,
                    color: active ? "#0ea5a4" : "#94a3b8",
                  }}
                >
                  {item.icon}
                </ListItemIcon>

                {open && (
                  <ListItemText
                    primary={item.text}
                    sx={{
                      "& .MuiTypography-root": {
                        fontSize: "13px",
                        color: active ? "#ffffff" : "#cbd5e1",
                      },
                    }}
                  />
                )}
              </ListItemButton>
            );
          })}

        {/* LOGOUT */}
        <ListItemButton onClick={handleLogout} sx={styles.logout}>
          <ListItemIcon
            sx={{ color: "#ef4444", minWidth: 0, mr: open ? 2 : 0 }}
          >
            <LogoutIcon />
          </ListItemIcon>

          {open && (
            <ListItemText
              primary="Logout"
              sx={{
                "& .MuiTypography-root": {
                  fontSize: "13px",
                  color: "#ef4444",
                },
              }}
            />
          )}
        </ListItemButton>
      </List>
    </Drawer>
  );
}

/* ===== STYLES ===== */
const styles = {
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "14px",
  },

  logo: {
    fontSize: "16px",
    fontWeight: 600,
    color: "#0ea5a4",
    letterSpacing: "0.5px",
  },

  profile: {
    padding: "14px",
  },

  name: {
    fontSize: "13px",
    fontWeight: 500,
    color: "#e5e7eb",
  },

  role: {
    fontSize: "11px",
    color: "#94a3b8",
    marginTop: "4px",
  },

  item: {
    mx: 1,
    borderRadius: "10px",
    transition: "0.2s",
    "&:hover": {
      backgroundColor: "rgba(255,255,255,0.05)",
    },
  },

  logout: {
    mt: 2,
    mx: 1,
    borderRadius: "10px",
    "&:hover": {
      backgroundColor: "rgba(239,68,68,0.08)",
    },
  },
};