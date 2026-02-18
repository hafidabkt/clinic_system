import { Navigate } from "react-router-dom";

export default function AdminRoute({ children }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role"); // <-- optional if backend returns role

  // Only allow admin
  if (!token || role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return children;
}
