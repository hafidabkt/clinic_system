import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard, { PageWrapper } from "./pages/Dashboard";
import Users from "./pages/Users";
import Patients from "./pages/patients";
import Diagnoses from "./pages/Diagnoses";
import Statistics from "./pages/statistics";
import About from "./pages/About";
import Settings from "./pages/Settings";
import SystemSettings from "./pages/SystemSettings";
import ProfileSettings from "./pages/ProfileSettings";
import SecuritySettings from "./pages/SecuritySettings";
function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to="/" />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* LOGIN */}
        <Route path="/" element={<Login />} />

        {/* DASHBOARD LAYOUT */}
        <Route
          path="/dashboard/*"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        >

          {/* DEFAULT */}
          <Route
            index
            element={
              <PageWrapper title="Dashboard Overview">
                <Statistics />
              </PageWrapper>
            }
          />

          <Route
            path="users"
            element={
              <PageWrapper title="Users Management">
                <Users />
              </PageWrapper>
            }
          />

          <Route
            path="patients"
            element={
              <PageWrapper title="Patients Records">
                <Patients />
              </PageWrapper>
            }
          />

          <Route
            path="diagnosis"
            element={
              <PageWrapper title="Diagnosis Analysis">
                <Diagnoses />
              </PageWrapper>
            }
          />

          {/* ================= SETTINGS HUB ================= */}
          <Route
            path="settings"
            element={
              <PageWrapper title="Settings">
                <Settings />
              </PageWrapper>
            }
          />
          <Route
            path="about"
            element={
              <PageWrapper title="About">
                <About />
              </PageWrapper>
            }
          />

          {/* ================= SETTINGS CHILD ROUTES ================= */}
          <Route
            path="settings/profile"
            element={
              <PageWrapper title="Profile Settings">
                <ProfileSettings />
              </PageWrapper>
            }
          />

          <Route
            path="settings/security"
            element={
              <PageWrapper title="Security Settings">
                <SecuritySettings />
              </PageWrapper>
            }
          />
          <Route
            path="settings/system"
            element={
              <PageWrapper title="System Settings">
                <SystemSettings />
              </PageWrapper>
            }
          />

        </Route>

      </Routes>
    </BrowserRouter>
  );
}