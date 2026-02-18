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

const Patients = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const navigate = useNavigate();

  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [currentUserRole, setCurrentUserRole] = useState(null);

  const [openDialog, setOpenDialog] = useState(false);
  const [newPatient, setNewPatient] = useState({
    name: "",
    age: "",
    sex: "",
    id_number: "",
  });

  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);

  const [anchorEl, setAnchorEl] = useState(null);
  const [menuPatient, setMenuPatient] = useState(null);
  const openMenu = Boolean(anchorEl);

  useEffect(() => {
    fetchCurrentUser();
    fetchPatients();
  }, []);

  const fetchCurrentUser = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const response = await api.get("/users/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCurrentUserRole(response.data.role);
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to get user role");
    }
  };

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/");
        return;
      }

      const response = await api.get("/patients", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setPatients(response.data);
    } catch (error) {
      error.response?.status === 403
        ? alert("Access denied. Are you admin/clinician?")
        : alert("Failed to fetch patients");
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
      if (search) params.name = search;

      const response = await api.get("/patients", {
        headers: { Authorization: `Bearer ${token}` },
        params,
      });

      setPatients(response.data);
    } catch {
      alert("No patients found");
      setPatients([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePatient = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await api.post("/patients", newPatient, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setPatients([...patients, response.data]);
      setOpenDialog(false);
      setNewPatient({
        name: "",
        age: "",
        sex: "",
        id_number: "",
      });
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to create patient");
    }
  };

  const handleEditPatient = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await api.put(
        `/patients/${selectedPatient.id}`,
        selectedPatient,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setPatients(
        patients.map((p) =>
          p.id === selectedPatient.id ? response.data : p
        )
      );

      setOpenEditDialog(false);
      setSelectedPatient(null);
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to update patient");
    }
  };

  const handleDeletePatient = async (id) => {
    if (!window.confirm("Are you sure you want to delete this patient?")) return;

    try {
      const token = localStorage.getItem("token");
      await api.delete(`/patients/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setPatients(patients.filter((p) => p.id !== id));
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to delete patient");
    }
  };

  const handleMenuOpen = (event, patient) => {
    setAnchorEl(event.currentTarget);
    setMenuPatient(patient);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setMenuPatient(null);
  };

  // 🔹 Columns without diagnosis
  const columns = [
        { field: "id", headerName: "ID", flex: 0.5 },
        { field: "age", headerName: "Age", flex: 0.5 },
        { field: "sex", headerName: "Sex", flex: 0.5 },
    ...(currentUserRole !== "researcher"
        ? [
            { field: "name", headerName: "Name", flex: 1 },
            { field: "id_number", headerName: "ID Number", flex: 1 },
            {
        field: "actions",
        headerName: "Actions",
        flex: 0.5,
        sortable: false,
        renderCell: (params) =>
            currentUserRole !== "researcher" ? (
            <IconButton
                onClick={(event) => handleMenuOpen(event, params.row)}
                sx={{ color: colors.grey[100] }}
            >
                <MoreVertIcon />
            </IconButton>
            ) : null,
        },
        ]
      : []),
  ];

  return (
    <Box m="20px">
      <Header title="PATIENTS" subtitle="List of all patients" />

      {currentUserRole !== "researcher" && (
        <Box mb={2} display="flex" gap={2} flexWrap="wrap">
          <TextField
            size="small"
            placeholder="Search by name"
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
            New Patient
          </Button>
        </Box>
      )}

      <Box height="75vh">
        <DataGrid
          rows={patients}
          columns={columns}
          loading={loading}
          components={{ Toolbar: GridToolbar }}
          getRowId={(row) => row.id}
        />
      </Box>

      {/* ACTION MENU */}
      {currentUserRole !== "researcher" && (
        <Menu anchorEl={anchorEl} open={openMenu} onClose={handleMenuClose}>
          <MenuItem
            onClick={() => {
              setSelectedPatient(menuPatient);
              setOpenEditDialog(true);
              handleMenuClose();
            }}
          >
            <EditIcon sx={{ mr: 1 }} />
            Edit
          </MenuItem>

          <MenuItem
            onClick={() => {
              handleDeletePatient(menuPatient.id);
              handleMenuClose();
            }}
          >
            <DeleteIcon sx={{ mr: 1 }} />
            Delete
          </MenuItem>
        </Menu>
      )}

      {/* EDIT DIALOG */}
      {currentUserRole !== "researcher" && (
        <Dialog
          open={openEditDialog}
          onClose={() => setOpenEditDialog(false)}
        >
          <DialogTitle>Edit Patient</DialogTitle>
          <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            <TextField
              label="Name"
              value={selectedPatient?.name || ""}
              onChange={(e) =>
                setSelectedPatient({ ...selectedPatient, name: e.target.value })
              }
            />
            <TextField
              label="Age"
              type="number"
              value={selectedPatient?.age || ""}
              onChange={(e) =>
                setSelectedPatient({ ...selectedPatient, age: e.target.value })
              }
            />
            <TextField
              select
              label="Sex"
              value={selectedPatient?.sex || ""}
              onChange={(e) =>
                setSelectedPatient({ ...selectedPatient, sex: e.target.value })
              }
            >
              <MenuItem value="male">Male</MenuItem>
              <MenuItem value="female">Female</MenuItem>
              <MenuItem value="other">Other</MenuItem>
            </TextField>
            <TextField
              label="ID Number"
              value={selectedPatient?.id_number || ""}
              onChange={(e) =>
                setSelectedPatient({ ...selectedPatient, id_number: e.target.value })
              }
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenEditDialog(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleEditPatient}>
              Save Changes
            </Button>
          </DialogActions>
        </Dialog>
      )}

      {/* CREATE DIALOG */}
      {currentUserRole !== "researcher" && (
        <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
          <DialogTitle>Create Patient</DialogTitle>
          <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            <TextField
              label="Name"
              value={newPatient.name}
              onChange={(e) =>
                setNewPatient({ ...newPatient, name: e.target.value })
              }
            />
            <TextField
              label="Age"
              type="number"
              value={newPatient.age}
              onChange={(e) =>
                setNewPatient({ ...newPatient, age: e.target.value })
              }
            />
            <TextField
              select
              label="Sex"
              value={newPatient.sex}
              onChange={(e) =>
                setNewPatient({ ...newPatient, sex: e.target.value })
              }
            >
              <MenuItem value="male">Male</MenuItem>
              <MenuItem value="female">Female</MenuItem>
              <MenuItem value="other">Other</MenuItem>
            </TextField>
            <TextField
              label="ID Number"
              value={newPatient.id_number}
              onChange={(e) =>
                setNewPatient({ ...newPatient, id_number: e.target.value })
              }
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleCreatePatient}>
              Create
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
};

export default Patients;
