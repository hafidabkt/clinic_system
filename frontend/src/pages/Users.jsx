import { useState, useEffect } from "react";
import {
  Box,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  Menu,
  TextField,
  InputAdornment,
} from "@mui/material";

import { DataGrid, GridToolbar } from "@mui/x-data-grid";

import Header from "../components/Header";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import MoreVertIcon from "@mui/icons-material/MoreVert";

const Users = () => {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  const [openDialog, setOpenDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);

  const [newUser, setNewUser] = useState({
    username: "",
    email: "",
    role: "clinician",
    password: "",
  });

  const [selectedUser, setSelectedUser] = useState(null);

  const [anchorEl, setAnchorEl] = useState(null);
  const [menuUser, setMenuUser] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const getToken = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return null;
    }
    return token;
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);

      const token = getToken();
      if (!token) return;

      const res = await api.get("/users", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setUsers(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  /* ================= CREATE ================= */
  const handleCreateUser = async () => {
    try {
      const token = getToken();
      if (!token) return;

      const res = await api.post("/users", newUser, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setUsers((prev) => [...prev, res.data]);
      setOpenDialog(false);

      setNewUser({
        username: "",
        email: "",
        role: "clinician",
        password: "",
      });
    } catch (err) {
      console.log(err);
    }
  };

  /* ================= UPDATE ================= */
  const handleEditUser = async () => {
    try {
      const token = getToken();

      const res = await api.put(
        `/users/${selectedUser.id}`,
        selectedUser,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setUsers((prev) =>
        prev.map((u) => (u.id === selectedUser.id ? res.data : u))
      );

      setOpenEditDialog(false);
      setSelectedUser(null);
    } catch (err) {
      console.log(err);
    }
  };

  /* ================= DELETE ================= */
  const handleDeleteUser = async (id) => {
    try {
      const token = getToken();

      await api.delete(`/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setUsers((prev) => prev.filter((u) => u.id !== id));
      handleMenuClose();
    } catch (err) {
      console.log(err);
    }
  };

  /* ================= MENU ================= */
  const handleMenuOpen = (event, user) => {
    setAnchorEl(event.currentTarget);
    setMenuUser(user);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setMenuUser(null);
  };

  /* ================= COLUMNS ================= */
  const columns = [
    { field: "id", headerName: "ID", flex: 0.5 },

    { field: "username", headerName: "Username", flex: 1.2 },
    { field: "email", headerName: "Email", flex: 1.5 },

    {
  field: "role",
  headerName: "Role",
  flex: 1,
  renderCell: (params) => {
    const role = params.value;

    const style =
      role === "admin"
        ? { bg: "#fee2e2", color: "#b91c1c" }
        : role === "clinician"
        ? { bg: "#dcfce7", color: "#166534" }
        : { bg: "#dbeafe", color: "#1e40af" };

    return (
      <Box
        sx={{
          px: 1,
          py: 0.3,
          borderRadius: "6px",
          backgroundColor: style.bg,
          color: style.color,
          fontSize: "11px",
          fontWeight: 600,
          textTransform: "capitalize",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          minWidth: "70px",
          lineHeight: 1.2,
        }}
      >
        {role}
      </Box>
    );
  },
},

    {
      field: "actions",
      headerName: "Actions",
      flex: 0.5,
      renderCell: (params) => (
        <IconButton onClick={(e) => handleMenuOpen(e, params.row)}>
          <MoreVertIcon />
        </IconButton>
      ),
    },
  ];

  return (
    <Box m="20px">
      <Header title="USERS" subtitle="User management system" />

      {/* ACTION BAR (ONLY CREATE BUTTON NOW) */}
      <Box mb={2} display="flex" justifyContent="flex-end">
        <Button
          startIcon={<AddIcon />}
          onClick={() => setOpenDialog(true)}
          variant="contained"
          sx={{
            backgroundColor: "#0ea5a4",
            textTransform: "none",
            borderRadius: "10px",
            "&:hover": { backgroundColor: "#0d9488" },
          }}
        >
          New User
        </Button>
      </Box>

      {/* TABLE */}
      <Box height="75vh">
        <DataGrid
          rows={users}
          columns={columns}
          loading={loading}
          components={{ Toolbar: GridToolbar }}
          getRowId={(row) => row.id}
        />
      </Box>

      {/* MENU */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem
          onClick={() => {
            setSelectedUser(menuUser);
            setOpenEditDialog(true);
            handleMenuClose();
          }}
        >
          <EditIcon sx={{ mr: 1 }} /> Edit
        </MenuItem>

        <MenuItem onClick={() => handleDeleteUser(menuUser?.id)}>
          <DeleteIcon sx={{ mr: 1 }} /> Delete
        </MenuItem>
      </Menu>

      {/* CREATE */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>Create User</DialogTitle>

        <DialogContent
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            mt: 1,
            pb: 2,
          }}
        >
          <TextField
            label="Username"
            value={newUser.username}
            onChange={(e) =>
              setNewUser({ ...newUser, username: e.target.value })
            }
          />

          <TextField
            label="Email"
            value={newUser.email}
            onChange={(e) =>
              setNewUser({ ...newUser, email: e.target.value })
            }
          />

          <TextField
            label="Password"
            type="password"
            value={newUser.password}
            onChange={(e) =>
              setNewUser({ ...newUser, password: e.target.value })
            }
          />

          <TextField
            select
            label="Role"
            value={newUser.role}
            onChange={(e) =>
              setNewUser({ ...newUser, role: e.target.value })
            }
          >
            <MenuItem value="admin">Admin</MenuItem>
            <MenuItem value="clinician">Clinician</MenuItem>
            <MenuItem value="researcher">Researcher</MenuItem>
          </TextField>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button
            variant="contained"
            sx={{
              backgroundColor: "#0ea5a4",
              "&:hover": { backgroundColor: "#0d9488" },
            }}
            onClick={handleCreateUser}
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>

      {/* EDIT */}
      <Dialog
        open={openEditDialog}
        onClose={() => setOpenEditDialog(false)}
      >
        <DialogTitle>Edit User</DialogTitle>

        <DialogContent
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            mt: 1,
            pb: 2,
          }}
        >
          <TextField
            label="Username"
            value={selectedUser?.username || ""}
            onChange={(e) =>
              setSelectedUser({
                ...selectedUser,
                username: e.target.value,
              })
            }
          />

          <TextField
            label="Email"
            value={selectedUser?.email || ""}
            onChange={(e) =>
              setSelectedUser({
                ...selectedUser,
                email: e.target.value,
              })
            }
          />

          <TextField
            label="Password"
            type="password"
            onChange={(e) =>
              setSelectedUser({
                ...selectedUser,
                password: e.target.value,
              })
            }
          />

          <TextField
            select
            label="Role"
            value={selectedUser?.role || ""}
            onChange={(e) =>
              setSelectedUser({
                ...selectedUser,
                role: e.target.value,
              })
            }
          >
            <MenuItem value="admin">Admin</MenuItem>
            <MenuItem value="clinician">Clinician</MenuItem>
            <MenuItem value="researcher">Researcher</MenuItem>
          </TextField>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpenEditDialog(false)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            sx={{
              backgroundColor: "#0ea5a4",
              "&:hover": { backgroundColor: "#0d9488" },
            }}
            onClick={handleEditUser}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Users;