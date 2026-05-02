import { useState, useEffect } from "react";
import {
  Box,
  TextField,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  Menu,
  Autocomplete,
} from "@mui/material";

import { DataGrid, GridToolbar } from "@mui/x-data-grid";

import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import MoreVertIcon from "@mui/icons-material/MoreVert";

import Header from "../components/Header";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

const Diagnoses = () => {
  const [octFile, setOctFile] = useState(null);

  const navigate = useNavigate();

  const [diagnoses, setDiagnoses] = useState([]);
  const [loading, setLoading] = useState(false);

  const [creating, setCreating] = useState(false); // ✅ NEW LOADING STATE

  const [currentUserRole, setCurrentUserRole] = useState(null);

  const [openDialog, setOpenDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);

  const [newDiag, setNewDiag] = useState({
    patient_id: "",
    diagnosis_text: "",
    validation: false,
    confidence_score: "",
  });

  const [selectedDiag, setSelectedDiag] = useState(null);

  const [anchorEl, setAnchorEl] = useState(null);
  const [menuDiag, setMenuDiag] = useState(null);

  const [patients, setPatients] = useState([]);

  useEffect(() => {
    fetchCurrentUser();
    fetchDiagnoses();
    fetchPatients();
  }, []);

  const getToken = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return null;
    }
    return token;
  };

  const closeMenu = () => {
    setAnchorEl(null);
    setMenuDiag(null);
  };

  /* ================= DATA ================= */
  const fetchCurrentUser = async () => {
    try {
      const token = getToken();
      if (!token) return;

      const res = await api.get("/users/me", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setCurrentUserRole(res.data.role);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchPatients = async () => {
    try {
      const token = getToken();
      if (!token) return;

      const res = await api.get("/patients", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setPatients(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchDiagnoses = async () => {
    try {
      setLoading(true);

      const token = getToken();
      if (!token) return;

      const res = await api.get("/diagnoses", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setDiagnoses(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  /* ================= CREATE ================= */
  const handleCreateDiagnosis = async () => {
    try {
      setCreating(true); // ✅ start loading

      const token = getToken();
      if (!token) return;

      if (!octFile || !newDiag.patient_id) {
        alert("Please select patient and upload file");
        return;
      }

      const studyId = crypto.randomUUID();

      const formData = new FormData();
      formData.append("patient_id", newDiag.patient_id);
      formData.append("study_id", studyId);
      formData.append("file", octFile);

      await api.post("/upload/study", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      const res = await api.post(
        "/diagnoses",
        {
          patient_id: newDiag.patient_id,
          study_id: studyId,
          diagnosis_text: newDiag.diagnosis_text,
          validation: newDiag.validation,
          confidence_score: newDiag.confidence_score,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setDiagnoses((prev) => [...prev, res.data]);

      setOpenDialog(false);
      setOctFile(null);
      setNewDiag({
        patient_id: "",
        diagnosis_text: "",
        validation: false,
        confidence_score: "",
      });
    } catch (err) {
      console.log(err);
      alert("Create failed");
    } finally {
      setCreating(false); // ✅ stop loading
    }
  };

  /* ================= UPDATE ================= */
  const handleEditDiagnosis = async () => {
    try {
      const token = getToken();
      if (!token) return;

      const res = await api.put(
        `/diagnoses/${selectedDiag.id}`,
        selectedDiag,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setDiagnoses((prev) =>
        prev.map((d) => (d.id === selectedDiag.id ? res.data : d))
      );

      setOpenEditDialog(false);
      setSelectedDiag(null);
    } catch (err) {
      console.log(err);
    }
  };

  /* ================= DELETE ================= */
  const handleDeleteDiagnosis = async (id) => {
    try {
      const token = getToken();
      if (!token) return;

      await api.delete(`/diagnoses/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setDiagnoses((prev) => prev.filter((d) => d.id !== id));
      closeMenu();
    } catch (err) {
      console.log(err);
    }
  };

  /* ================= VALIDATE ================= */
  const handleValidate = async (id) => {
    try {
      const token = getToken();

      const res = await api.patch(
        `/diagnoses/${id}/validate`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setDiagnoses((prev) =>
        prev.map((d) => (d.id === id ? res.data : d))
      );
    } catch (err) {
      console.log(err);
    }
  };

  /* ================= COLUMNS ================= */
  const columns = [
    { field: "id", headerName: "ID", flex: 0.5 },
    { field: "diagnosis_text", headerName: "Diagnosis", flex: 2 },
    { field: "confidence_score", headerName: "Confidence", flex: 1 },

    {
      field: "validation",
      headerName: "Validation",
      flex: 0.7,
      renderCell: (params) => {
        const isValid = params.value;

        const canValidate =
          currentUserRole === "admin" ||
          currentUserRole === "clinician";

        return (
          <Button
            size="small"
            variant="contained"
            disabled={!canValidate}
            color={isValid ? "success" : "error"}
            onClick={() => handleValidate(params.row.id)}
            sx={{
              textTransform: "none",
              fontWeight: 600,
              borderRadius: "8px",
              fontSize: "12px",
            }}
          >
            {isValid ? "Validated" : "Pending"}
          </Button>
        );
      },
    },

    {
      field: "actions",
      headerName: "Actions",
      flex: 0.5,
      renderCell: (params) => (
        <IconButton
          onClick={(e) => {
            setAnchorEl(e.currentTarget);
            setMenuDiag(params.row);
          }}
        >
          <MoreVertIcon />
        </IconButton>
      ),
    },
  ];

  return (
    <Box m="20px">
      <Header
        title="DIAGNOSES"
        subtitle="AI OCT diagnosis management system"
      />

      {/* ADD BUTTON */}
      <Box display="flex" justifyContent="flex-end" mb={2}>
        <Button
          startIcon={<AddIcon />}
          onClick={() => setOpenDialog(true)}
          disabled={creating}
          variant="contained"
          sx={{
            backgroundColor: "#0ea5a4",
            textTransform: "none",
            borderRadius: "10px",
            "&:hover": { backgroundColor: "#0d9488" },
          }}
        >
          {creating ? "Creating..." : "New Diagnosis"}
        </Button>
      </Box>

      {/* TABLE */}
      <Box height="70vh">
        <DataGrid
          rows={diagnoses}
          columns={columns}
          loading={loading}
          getRowId={(row) => row.id}
          components={{ Toolbar: GridToolbar }}
        />
      </Box>

      {/* MENU */}
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={closeMenu}>
        <MenuItem
          onClick={() => {
            setSelectedDiag(menuDiag);
            setOpenEditDialog(true);
            closeMenu();
          }}
        >
          <EditIcon fontSize="small" /> Edit
        </MenuItem>

        <MenuItem onClick={() => handleDeleteDiagnosis(menuDiag?.id)}>
          <DeleteIcon fontSize="small" /> Delete
        </MenuItem>
      </Menu>

      {/* CREATE */}
      <Dialog
  open={openDialog}
  onClose={() => setOpenDialog(false)}
  fullWidth
  maxWidth="sm"
>
  <DialogTitle sx={{ fontWeight: 600 }}>
    Create New Diagnosis
  </DialogTitle>

  <DialogContent
    sx={{
      display: "flex",
      flexDirection: "column",
      gap: 2,
      mt: 1,
      pb: 2,
    }}
  >
    {/* Patient */}
    <Autocomplete
      options={patients}
      getOptionLabel={(o) => o.name || ""}
      onChange={(e, v) =>
        setNewDiag({ ...newDiag, patient_id: v?.id || "" })
      }
      renderInput={(params) => (
        <TextField
          {...params}
          label="Patient"
          fullWidth
          size="small"
        />
      )}
    />

    {/* Diagnosis */}
    <TextField
      fullWidth
      size="small"
      label="Diagnosis"
      multiline
      minRows={3}
      onChange={(e) =>
        setNewDiag({ ...newDiag, diagnosis_text: e.target.value })
      }
    />

    {/* Confidence */}
    <TextField
      fullWidth
      size="small"
      type="number"
      label="Confidence Score"
      onChange={(e) =>
        setNewDiag({ ...newDiag, confidence_score: e.target.value })
      }
    />

    {/* File Upload */}
    <Box
      sx={{
        border: "1px dashed #cbd5e1",
        borderRadius: "12px",
        padding: "14px",
        textAlign: "center",
        backgroundColor: "#f8fafc",
      }}
    >
      <Button variant="outlined" component="label" size="small">
        Upload OCT File
        <input
          type="file"
          hidden
          onChange={(e) => setOctFile(e.target.files[0])}
        />
      </Button>

      {octFile && (
        <Box sx={{ mt: 1, fontSize: "12px", color: "#475569" }}>
          Selected: {octFile.name}
        </Box>
      )}
    </Box>
  </DialogContent>

  <DialogActions sx={{ px: 3, pb: 2 }}>
    <Button onClick={() => setOpenDialog(false)}>
      Cancel
    </Button>

    <Button
      onClick={handleCreateDiagnosis}
      variant="contained"
      sx={{
        backgroundColor: "#0ea5a4",
        textTransform: "none",
        borderRadius: "10px",
        px: 3,
        "&:hover": { backgroundColor: "#0d9488" },
      }}
    >
      {creating ? "Creating..." : "Create"}
    </Button>
  </DialogActions>
</Dialog>

      {/* EDIT */}
      <Dialog open={openEditDialog} onClose={() => setOpenEditDialog(false)}>
        <DialogTitle>Edit Diagnosis</DialogTitle>

        <DialogContent>
          <TextField
            fullWidth
            value={selectedDiag?.diagnosis_text || ""}
            onChange={(e) =>
              setSelectedDiag({
                ...selectedDiag,
                diagnosis_text: e.target.value,
              })
            }
          />
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpenEditDialog(false)}>Cancel</Button>
          <Button onClick={handleEditDiagnosis} variant="contained">
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Diagnoses;