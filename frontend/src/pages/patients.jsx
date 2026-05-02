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
  Paper,
} from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";

import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import MoreVertIcon from "@mui/icons-material/MoreVert";

import Header from "../components/Header";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

const Patients = () => {
  const navigate = useNavigate();

  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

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
    } catch {
      alert("Failed to fetch patients");
    } finally {
      setLoading(false);
    }
  };

  /* ================= CREATE ================= */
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

  /* ================= EDIT ================= */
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
    } catch {
      alert("Failed to update patient");
    }
  };

  /* ================= DELETE ================= */
  const handleDeletePatient = async (id) => {
    try {
      const token = localStorage.getItem("token");
      await api.delete(`/patients/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setPatients(patients.filter((p) => p.id !== id));
    } catch {
      alert("Failed to delete patient");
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

  /* ================= COLUMNS ================= */
  const columns = [
    { field: "id", headerName: "ID", flex: 0.4 },
    { field: "name", headerName: "Name", flex: 1.2 },
    { field: "age", headerName: "Age", flex: 0.5 },
    { field: "sex", headerName: "Sex", flex: 0.6 },
    { field: "id_number", headerName: "ID Number", flex: 1 },

    ...(currentUserRole !== "researcher"
      ? [
          {
            field: "actions",
            headerName: "Actions",
            flex: 0.4,
            renderCell: (params) => (
              <IconButton
                onClick={(event) => handleMenuOpen(event, params.row)}
                sx={{ color: "#64748b" }}
              >
                <MoreVertIcon />
              </IconButton>
            ),
          },
        ]
      : []),
  ];

  return (
    <Box m="20px">
      <Header title="PATIENTS" subtitle="Manage clinic patients" />

      {/* TOP BAR (ONLY BUTTON) */}
{currentUserRole !== "researcher" && (
  <Box display="flex" justifyContent="flex-end" mb={2}>
    <Button
      variant="contained"
      startIcon={<AddIcon />}
      onClick={() => setOpenDialog(true)}
      sx={{
        backgroundColor: "#0ea5a4",
        textTransform: "none",
        borderRadius: "10px",
        px: 2.5,
        py: 1,
        fontWeight: 500,
        boxShadow: "none",
        "&:hover": {
          backgroundColor: "#0d9488",
          boxShadow: "none",
        },
      }}
    >
      New Patient
    </Button>
  </Box>
)}

      {/* TABLE */}
      <Paper
        sx={{
          height: "75vh",
          borderRadius: "12px",
          border: "1px solid #e5e7eb",
          overflow: "hidden",
        }}
      >
        <DataGrid
          rows={patients}
          columns={columns}
          loading={loading}
          components={{ Toolbar: GridToolbar }}
          getRowId={(row) => row.id}
        />
      </Paper>

      {/* MENU */}
      <Menu anchorEl={anchorEl} open={openMenu} onClose={handleMenuClose}>
        <MenuItem
          onClick={() => {
            setSelectedPatient(menuPatient);
            setOpenEditDialog(true);
            handleMenuClose();
          }}
        >
          <EditIcon fontSize="small" sx={{ mr: 1 }} />
          Edit
        </MenuItem>

        <MenuItem onClick={() => handleDeletePatient(menuPatient.id)}>
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>

      {/* CREATE DIALOG */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 600 }}>Create Patient</DialogTitle>

        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          <TextField
            label="Name"
            value={newPatient.name}
            onChange={(e) => setNewPatient({ ...newPatient, name: e.target.value })}
          />

          <TextField
            label="Age"
            type="number"
            value={newPatient.age}
            onChange={(e) => setNewPatient({ ...newPatient, age: e.target.value })}
          />

          <TextField
            select
            label="Sex"
            value={newPatient.sex}
            onChange={(e) => setNewPatient({ ...newPatient, sex: e.target.value })}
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

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button
            onClick={handleCreatePatient}
            variant="contained"
            sx={{
              backgroundColor: "#0ea5a4",
              borderRadius: "10px",
              textTransform: "none",
              "&:hover": { backgroundColor: "#0d9488" },
            }}
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>

      {/* EDIT DIALOG */}
      <Dialog open={openEditDialog} onClose={() => setOpenEditDialog(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 600 }}>Edit Patient</DialogTitle>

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
              setSelectedPatient({
                ...selectedPatient,
                id_number: e.target.value,
              })
            }
          />
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpenEditDialog(false)}>Cancel</Button>
          <Button
            onClick={handleEditPatient}
            variant="contained"
            sx={{
              backgroundColor: "#0ea5a4",
              borderRadius: "10px",
              textTransform: "none",
              "&:hover": { backgroundColor: "#0d9488" },
            }}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Patients;