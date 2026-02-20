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
import { Autocomplete } from "@mui/material";

const Diagnoses = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const navigate = useNavigate();

  const [diagnoses, setDiagnoses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [currentUserRole, setCurrentUserRole] = useState(null);

  const [openDialog, setOpenDialog] = useState(false);
  const [newDiag, setNewDiag] = useState({
    patient_id: "",
    diagnosis_text: "",
    oct_path: "",
    validation: false,
    confidence_score: "",
  });

  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [selectedDiag, setSelectedDiag] = useState(null);

  const [anchorEl, setAnchorEl] = useState(null);
  const [menuDiag, setMenuDiag] = useState(null);
  const openMenu = Boolean(anchorEl);
  const [patients, setPatients] = useState([]);
  const [, setPatientSearch] = useState("");

  useEffect(() => {
    fetchCurrentUser();
    fetchDiagnoses();
    fetchPatients();
  }, []);

  const fetchPatients = async (query = "") => {
    try {
      const token = localStorage.getItem("token");
      const params = query ? { search: query } : {};
      const response = await api.get("/patients", {
        headers: { Authorization: `Bearer ${token}` },
        params,
      });
      setPatients(response.data);
    } catch (error) {
      console.error("Failed to fetch patients", error);
    }
  };

  const fetchDiagnoses = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/");
        return;
      }

      const params = {};
      if (search) params.diagnosis_text = search;

      const response = await api.get("/diagnoses", {
        headers: { Authorization: `Bearer ${token}` },
        params,
      });

      // flatten patient info + add created_at & confidence_score
      const flatDiagnoses = response.data.map((d) => ({
        ...d,
        patient_id: d.patient?.id ?? "",
        patient_age: d.patient?.age ?? "",
        patient_sex: d.patient?.sex ?? "",
        created_at: d.created_at ?? "",
        confidence_score: d.confidence_score ?? "",
      }));

      setDiagnoses(flatDiagnoses);
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to fetch diagnoses");
    } finally {
      setLoading(false);
    }
  };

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

  // CREATE, EDIT, DELETE handlers
  const handleCreateDiagnosis = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await api.post("/diagnoses", newDiag, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDiagnoses([...diagnoses, response.data]);
      setOpenDialog(false);
      setNewDiag({
        patient_id: "",
        diagnosis_text: "",
        oct_path: "",
        validation: false,
        confidence_score: "",
      });
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to create diagnosis");
    }
  };

  const handleEditDiagnosis = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await api.put(`/diagnoses/${selectedDiag.id}`, selectedDiag, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDiagnoses(
        diagnoses.map((d) => (d.id === selectedDiag.id ? response.data : d))
      );
      setOpenEditDialog(false);
      setSelectedDiag(null);
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to update diagnosis");
    }
  };

  const handleDeleteDiagnosis = async (id) => {
    if (!window.confirm("Are you sure you want to delete this diagnosis?")) return;
    try {
      const token = localStorage.getItem("token");
      await api.delete(`/diagnoses/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDiagnoses(diagnoses.filter((d) => d.id !== id));
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to delete diagnosis");
    }
  };

  const handleMenuOpen = (event, diag) => {
    setAnchorEl(event.currentTarget);
    setMenuDiag(diag);
  };
  const handleMenuClose = () => {
    setAnchorEl(null);
    setMenuDiag(null);
  };

  // Columns
  const columns = [
    { field: "id", headerName: "ID", flex: 0.5 },
    { field: "patient_id", headerName: "Patient ID", flex: 1 },
    { field: "patient_age", headerName: "Age", flex: 1 },
    { field: "patient_sex", headerName: "Sex", flex: 1 },
    { field: "diagnosis_text", headerName: "Diagnosis", flex: 2 },
    { field: "oct_path", headerName: "OCT Path", flex: 1 },
    { field: "validation", headerName: "Validated", flex: 0.5, type: "boolean" },
    { field: "confidence_score", headerName: "Confidence", flex: 1 },
    { field: "created_at", headerName: "Created At", flex: 1 },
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
  ];

  return (
    <Box m="20px">
      <Header title="DIAGNOSES" subtitle="Manage all diagnoses" />

      {currentUserRole !== "researcher" && (
        <Box mb={2} display="flex" gap={2} flexWrap="wrap">
          <TextField
            size="small"
            placeholder="Search by diagnosis"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={fetchDiagnoses}>
                    <SearchIcon />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            sx={{ backgroundColor: colors.greenAccent[600], color: colors.grey[100] }}
            onClick={() => setOpenDialog(true)}
          >
            New Diagnosis
          </Button>
        </Box>
      )}

      <Box height="70vh">
        <DataGrid
          rows={diagnoses}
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
              setSelectedDiag(menuDiag);
              setOpenEditDialog(true);
              handleMenuClose();
            }}
          >
            <EditIcon sx={{ mr: 1 }} /> Edit
          </MenuItem>
          <MenuItem
            onClick={() => {
              handleDeleteDiagnosis(menuDiag.id);
              handleMenuClose();
            }}
          >
            <DeleteIcon sx={{ mr: 1 }} /> Delete
          </MenuItem>
        </Menu>
      )}

      {/* CREATE DIALOG */}
      {currentUserRole !== "researcher" && (
        <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
          <DialogTitle>New Diagnosis</DialogTitle>
          <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            <Autocomplete
              options={patients}
              getOptionLabel={(option) => `${option.name} (${option.id_number})`}
              value={patients.find((p) => p.id === newDiag.patient_id) || null}
              onChange={(event, newValue) => {
                setNewDiag({ ...newDiag, patient_id: newValue?.id || "" });
              }}
              onInputChange={(event, newInputValue) => {
                setPatientSearch(newInputValue);
                fetchPatients(newInputValue);
              }}
              renderInput={(params) => <TextField {...params} label="Select Patient" />}
              fullWidth
            />
            <TextField
              label="Diagnosis Text"
              value={newDiag.diagnosis_text}
              onChange={(e) => setNewDiag({ ...newDiag, diagnosis_text: e.target.value })}
            />
            <TextField
              label="OCT Path"
              value={newDiag.oct_path}
              onChange={(e) => setNewDiag({ ...newDiag, oct_path: e.target.value })}
            />
            <TextField
              label="Confidence Score"
              type="number"
              value={newDiag.confidence_score}
              onChange={(e) => setNewDiag({ ...newDiag, confidence_score: e.target.value })}
            />
            <TextField
              select
              label="Validated"
              value={newDiag.validation}
              onChange={(e) => setNewDiag({ ...newDiag, validation: e.target.value === "true" })}
            >
              <MenuItem value="true">True</MenuItem>
              <MenuItem value="false">False</MenuItem>
            </TextField>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleCreateDiagnosis}>
              Create
            </Button>
          </DialogActions>
        </Dialog>
      )}

      {/* EDIT DIALOG */}
      {currentUserRole !== "researcher" && (
        <Dialog open={openEditDialog} onClose={() => setOpenEditDialog(false)}>
          <DialogTitle>Edit Diagnosis</DialogTitle>
          <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            <TextField
              label="Patient ID"
              type="number"
              value={selectedDiag?.patient_id || ""}
              onChange={(e) => setSelectedDiag({ ...selectedDiag, patient_id: e.target.value })}
            />
            <TextField
              label="Diagnosis Text"
              value={selectedDiag?.diagnosis_text || ""}
              onChange={(e) => setSelectedDiag({ ...selectedDiag, diagnosis_text: e.target.value })}
            />
            <TextField
              label="OCT Path"
              value={selectedDiag?.oct_path || ""}
              onChange={(e) => setSelectedDiag({ ...selectedDiag, oct_path: e.target.value })}
            />
            <TextField
              label="Confidence Score"
              type="number"
              value={selectedDiag?.confidence_score || ""}
              onChange={(e) => setSelectedDiag({ ...selectedDiag, confidence_score: e.target.value })}
            />
            <TextField
              label="Created At"
              value={selectedDiag?.created_at || ""}
              disabled
            />
            <TextField
              select
              label="Validated"
              value={selectedDiag?.validation}
              onChange={(e) => setSelectedDiag({ ...selectedDiag, validation: e.target.value === "true" })}
            >
              <MenuItem value="true">True</MenuItem>
              <MenuItem value="false">False</MenuItem>
            </TextField>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenEditDialog(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleEditDiagnosis}>
              Save
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
};

export default Diagnoses;