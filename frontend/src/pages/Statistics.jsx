import { useEffect, useState } from "react";
import { Box, Grid, Paper, Typography, Button } from "@mui/material";
import api from "../services/api";
import Header from "../components/Header";

export default function Statistics() {
  const [stats, setStats] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loadingPrediction, setLoadingPrediction] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      try {
        const res = await api.get("/statistics");
        if (isMounted) setStats(res.data);
      } catch (err) {
        console.error("Error fetching statistics", err);
      }
    };

    fetchData();
    return () => { isMounted = false; };
  }, []);

  const handleImageChange = (e) => {
    setImageFile(e.target.files[0]);
    setPrediction(null); // clear previous prediction
  };

  const handlePredict = async () => {
    if (!imageFile) return;
    setLoadingPrediction(true);

    const formData = new FormData();
    formData.append("file", imageFile);

    try {
      const res = await api.post("/predict", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setPrediction(res.data);
    } catch (err) {
      console.error("Error predicting image", err);
    } finally {
      setLoadingPrediction(false);
    }
  };

  if (!stats) return <Typography>Loading...</Typography>;

  return (
    <Box m="20px">
      <Header title="Dashboard" subtitle="Overview of Clinic Data" />

      <Grid container spacing={3}>
        {/* Overview Cards */}
        <Grid item xs={12} md={3}>
          <Paper sx={{ p: 3 }}>
            <Typography>Total Patients</Typography>
            <Typography variant="h5">{stats.overview.total_patients}</Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={3}>
          <Paper sx={{ p: 3 }}>
            <Typography>Total Diagnoses</Typography>
            <Typography variant="h5">{stats.overview.total_diagnoses}</Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={3}>
          <Paper sx={{ p: 3 }}>
            <Typography>Validated Diagnoses</Typography>
            <Typography variant="h5">{stats.overview.validated_diagnoses}</Typography>
          </Paper>
        </Grid>

        {/* Image Upload */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography>Upload Image for Prediction</Typography>
            <input type="file" accept="image/*" onChange={handleImageChange} />
            <Button
              variant="contained"
              sx={{ mt: 2 }}
              onClick={handlePredict}
              disabled={!imageFile || loadingPrediction}
            >
              {loadingPrediction ? "Predicting..." : "Predict"}
            </Button>

            {prediction && (
              <Box mt={2}>
                <Typography variant="h6">Prediction Result:</Typography>
                <Typography>{JSON.stringify(prediction)}</Typography>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}