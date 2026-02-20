// src/components/Sidebar.jsx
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
  useTheme,
} from "@mui/material";

import MenuIcon from "@mui/icons-material/Menu";
import PeopleIcon from "@mui/icons-material/People";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import PsychologyIcon from "@mui/icons-material/Psychology";
import SettingsIcon from "@mui/icons-material/Settings";
import InfoIcon from "@mui/icons-material/Info";
import LogoutIcon from "@mui/icons-material/Logout";

import { Link, useNavigate, useLocation } from "react-router-dom";
import { tokens } from "../theme";

// All menu items
const menuItems = [
  { text: "Dashboard", icon: <LocalHospitalIcon />, path: "/dashboard" },
  { text: "Users", icon: <PeopleIcon />, path: "/dashboard/users", adminOnly: true }, // ✅ use route path
  { text: "Patients", icon: <LocalHospitalIcon />, path: "/dashboard/patients" },
  { text: "Diagnosis", icon: <PsychologyIcon />, path: "/dashboard/diagnosis" },
  { text: "Settings", icon: <SettingsIcon />, path: "/dashboard/settings" },
  { text: "About Me", icon: <InfoIcon />, path: "/dashboard/about" },
];

export default function Sidebar() {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const [open, setOpen] = useState(true);

  // initialize state from localStorage directly
  const [username] = useState(() => localStorage.getItem("username") || "");
  const [role] = useState(() => localStorage.getItem("role") || "");

  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("role");
    navigate("/");
  };

  return (
    <Drawer
      variant="permanent"
      open={open}
      sx={{
        width: open ? 240 : 60,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: open ? 240 : 60,
          boxSizing: "border-box",
          transition: "width 0.3s",
          backgroundColor: colors.primary[400],
          color: colors.grey[100],
        },
      }}
    >
      {/* Header */}
      <Box display="flex" alignItems="center" justifyContent={open ? "space-between" : "center"} p={2}>
        {open && <Typography variant="h6" fontWeight="bold" color={colors.grey[100]}>CLINIC AI</Typography>}
        <IconButton onClick={() => setOpen(!open)} sx={{ color: colors.grey[100] }}>
          <MenuIcon />
        </IconButton>
      </Box>

      <Divider sx={{ borderColor: colors.grey[300] }} />

      {/* Profile */}
      {open && (
        <Box textAlign="center" p={2}>
          <Typography variant="subtitle1" fontWeight="bold" color={colors.grey[100]}>
            {username ? `Dr. ${username}` : "Dr. Princesse 👑"}
          </Typography>
          <Typography variant="body2" color={colors.greenAccent[500]}>
            {role ? role.toUpperCase() : "Role not set"} {/* Display role */}
          </Typography>
        </Box>
      )}

      <Divider sx={{ borderColor: colors.grey[300] }} />

      {/* Menu Items */}
      <List>
        {menuItems
          .filter((item) => !(item.adminOnly && role !== "admin")) // hide Users for non-admins
          .map((item) => (
            <ListItemButton
              key={item.text}
              component={Link}
              to={item.path} // ✅ correct route
              selected={location.pathname === item.path}
              sx={{
                justifyContent: open ? "initial" : "center",
                px: 2.5,
                "&.Mui-selected": {
                  backgroundColor: colors.blueAccent[500],
                  color: colors.grey[100],
                },
                "&:hover": {
                  backgroundColor: colors.blueAccent[400],
                  color: colors.grey[100],
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 0, mr: open ? 3 : "auto", justifyContent: "center", color: "inherit" }}>
                {item.icon}
              </ListItemIcon>
              {open && <ListItemText primary={item.text} />}
            </ListItemButton>
          ))}

        {/* Logout */}
        <ListItemButton
          onClick={handleLogout}
          sx={{
            justifyContent: open ? "initial" : "center",
            px: 2.5,
            mt: 2,
            color: colors.redAccent[500],
          }}
        >
          <ListItemIcon sx={{ minWidth: 0, mr: open ? 3 : "auto", justifyContent: "center", color: "inherit" }}>
            <LogoutIcon />
          </ListItemIcon>
          {open && <ListItemText primary="Logout" />}
        </ListItemButton>
      </List>
    </Drawer>
  );
}
