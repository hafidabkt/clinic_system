import { useState, useEffect } from "react";
import {
  Box,
  TextField,
  InputAdornment,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  Chip,
  Menu,
} from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import { tokens } from "../theme";
import Header from "../components/Header";
import { useTheme } from "@mui/material";
import api from "../services/api";
import { useNavigate } from "react-router-dom";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import MoreVertIcon from "@mui/icons-material/MoreVert";

const Users = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [openDialog, setOpenDialog] = useState(false);
  const [newUser, setNewUser] = useState({
    username: "",
    email: "",
    role: "clinician",
    password: "",
  });

  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // ✅ MENU STATE
  const [anchorEl, setAnchorEl] = useState(null);
  const [menuUser, setMenuUser] = useState(null);
  const openMenu = Boolean(anchorEl);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/");
        return;
      }

      const response = await api.get("/users", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setUsers(response.data);
    } catch (error) {
      error.response?.status === 403
        ? alert("Access denied. Are you admin?")
        :
      alert("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) return;

      const params = {};
      if (search.includes("@")) params.email = search;
      else params.username = search;

      const response = await api.get("/users/search", {
        headers: { Authorization: `Bearer ${token}` },
        params,
      });

      setUsers(response.data);
    } catch {
      alert("No users found");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await api.post("/users", newUser, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setUsers([...users, response.data]);
      setOpenDialog(false);
      setNewUser({
        username: "",
        email: "",
        role: "clinician",
        password: "",
      });
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to create user");
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?"))
      return;

    try {
      const token = localStorage.getItem("token");

      await api.delete(`/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setUsers(users.filter((user) => user.id !== id));
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to delete user");
    }
  };

  const handleEditUser = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await api.put(
        `/users/${selectedUser.id}`,
        selectedUser,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setUsers(
        users.map((user) =>
          user.id === selectedUser.id ? response.data : user
        )
      );

      setOpenEditDialog(false);
      setSelectedUser(null);
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to update user");
    }
  };

  // ✅ MENU HANDLERS
  const handleMenuOpen = (event, user) => {
    setAnchorEl(event.currentTarget);
    setMenuUser(user);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setMenuUser(null);
  };

  // 🔥 COLUMNS
  const columns = [
    { field: "id", headerName: "ID", flex: 0.5 },

    {
      field: "username",
      headerName: "Username",
      flex: 1,
      cellClassName: "name-column--cell",
    },

    { field: "email", headerName: "Email", flex: 1 },

    {
      field: "role",
      headerName: "Role",
      flex: 1,
      renderCell: (params) => {
        const role = params.value;

        let bgColor;
        if (role === "admin") bgColor = colors.redAccent[500];
        else if (role === "clinician")
          bgColor = colors.greenAccent[500];
        else bgColor = colors.blueAccent[500];

        return (
          <Chip
            label={role.toUpperCase()}
            sx={{
              backgroundColor: bgColor,
              color: colors.grey[100],
              fontWeight: "bold",
            }}
          />
        );
      },
    },

    {
      field: "actions",
      headerName: "Actions",
      flex: 0.5,
      sortable: false,
      renderCell: (params) => (
        <IconButton
          onClick={(event) => handleMenuOpen(event, params.row)}
          sx={{ color: colors.grey[100] }}
        >
          <MoreVertIcon />
        </IconButton>
      ),
    },
  ];

  return (
    <Box m="20px">
      <Header title="USERS" subtitle="List of all registered users" />

      {/* SEARCH + CREATE */}
      <Box mb={2} display="flex" gap={2} flexWrap="wrap">
        <TextField
          size="small"
          placeholder="Search by username or email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={handleSearch}>
                  <SearchIcon />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          sx={{
            backgroundColor: colors.greenAccent[600],
            color: colors.grey[100],
          }}
          onClick={() => setOpenDialog(true)}
        >
          New User
        </Button>
      </Box>

      {/* DATAGRID */}
      <Box height="75vh">
        <DataGrid
          rows={users}
          columns={columns}
          loading={loading}
          components={{ Toolbar: GridToolbar }}
          getRowId={(row) => row.id}
        />
      </Box>

      {/* ✅ ACTION MENU */}
      <Menu anchorEl={anchorEl} open={openMenu} onClose={handleMenuClose}>
        <MenuItem
          onClick={() => {
            setSelectedUser(menuUser);
            setOpenEditDialog(true);
            handleMenuClose();
          }}
        >
          <EditIcon sx={{ mr: 1 }} />
          Edit
        </MenuItem>

        <MenuItem
          onClick={() => {
            handleDeleteUser(menuUser.id);
            handleMenuClose();
          }}
        >
          <DeleteIcon sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>

      {/* EDIT DIALOG */}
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
            placeholder="Leave empty to keep current"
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
            <MenuItem value="clinician">
              Clinician
            </MenuItem>
            <MenuItem value="researcher">
              Researcher
            </MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEditDialog(false)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleEditUser}
          >
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      {/* CREATE DIALOG */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
      >
        <DialogTitle>Create User</DialogTitle>
        <DialogContent
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            mt: 1,
          }}
        >
          <TextField
            label="Username"
            value={newUser.username}
            onChange={(e) =>
              setNewUser({
                ...newUser,
                username: e.target.value,
              })
            }
          />
          <TextField
            label="Email"
            value={newUser.email}
            onChange={(e) =>
              setNewUser({
                ...newUser,
                email: e.target.value,
              })
            }
          />
          <TextField
            label="Password"
            type="password"
            value={newUser.password}
            onChange={(e) =>
              setNewUser({
                ...newUser,
                password: e.target.value,
              })
            }
          />
          <TextField
            select
            label="Role"
            value={newUser.role}
            onChange={(e) =>
              setNewUser({
                ...newUser,
                role: e.target.value,
              })
            }
          >
            <MenuItem value="admin">Admin</MenuItem>
            <MenuItem value="clinician">
              Clinician
            </MenuItem>
            <MenuItem value="researcher">
              Researcher
            </MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleCreateUser}
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Users;
