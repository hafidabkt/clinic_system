import { Box } from "@mui/material";
import Sidebar from "../components/Sidebar";
import { Routes, Route } from "react-router-dom";
import Users from "./Users";
import Patients from "./patients";
import Diagnoses from "./Diagnoses";
import Statistics from "./statistics";

const Dummy = ({ title }) => <h2>{title}</h2>;

export default function Dashboard() {
  return (
    <Box display="flex">
      <Sidebar />

      <Box flex={1} p={4}>
        <Routes>
          {/* Main Dashboard = Statistics */}
          <Route index element={<Statistics />} />

          <Route path="users" element={<Users />} />
          <Route path="patients" element={<Patients />} />
          <Route path="diagnosis" element={<Diagnoses />} />
          <Route path="settings" element={<Dummy title="Settings Page" />} />
          <Route path="about" element={<Dummy title="About Me" />} />
        </Routes>
      </Box>
    </Box>
  );
}