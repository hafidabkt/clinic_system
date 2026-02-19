import { Box } from "@mui/material";
import Sidebar from "../components/Sidebar";
import { Routes, Route } from "react-router-dom";
import PatientList from "../components/PatientList";
import Users from "./Users"; // import real Users page
import Patients from "./patients";
import Diagnoses from "./Diagnoses";

const Dummy = ({ title }) => <h2>{title}</h2>;

export default function Dashboard() {
  return (
    <Box display="flex">
      <Sidebar />

      <Box flex={1} p={4}>
        <Routes>
          <Route path="users" element={<Users />} /> {/* real users page */}
          <Route path="patients" element={<Patients/>} />
          <Route path="diagnosis" element={<Diagnoses />} />
          <Route path="settings" element={<Dummy title="Settings Page" />} />
          <Route path="about" element={<Dummy title="About Me" />} />
        </Routes>
      </Box>
    </Box>
  );
}
