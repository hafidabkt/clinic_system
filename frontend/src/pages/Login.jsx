import { useState } from "react";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    setLoading(true);
    try {
      const response = await api.post("/users/login", {
        username,
        password,
      });

      const data = response.data;

      localStorage.setItem("token", data.access_token);
      localStorage.setItem("username", username);
      localStorage.setItem("role", data.user.role);

      navigate("/dashboard");
    } catch (error) {
      console.error(error);
      alert("Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        {/* Header */}
        <div style={styles.header}>
          <h1 style={styles.title}>Precision Care</h1>
          <p style={styles.subtitle}>
            Secure access to your clinical dashboard
          </p>
        </div>

        {/* Inputs */}
        <div style={styles.form}>
          <input
            style={styles.input}
            placeholder="Username"
            onChange={(e) => setUsername(e.target.value)}
          />

          <input
            style={styles.input}
            type="password"
            placeholder="Password"
            onChange={(e) => setPassword(e.target.value)}
          />

          {/* Button */}
          <button
            style={loading ? styles.buttonDisabled : styles.button}
            onClick={handleLogin}
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In →"}
          </button>

          {/* Secondary action */}
          <p style={styles.secondaryText}>
            Need help? <span style={styles.link}>Contact support</span>
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    position: "fixed",
    inset: 0,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",

    /* DARK APP BACKGROUND */
    background: "#0f172a",
    fontFamily: "'Inter', 'Poppins', sans-serif",
  },

  card: {
    width: "380px",
    padding: "36px",
    borderRadius: "20px",

    /* DARK CARD like sidebar */
    backgroundColor: "#111827",
    border: "1px solid rgba(255,255,255,0.08)",
    boxShadow: "0 15px 40px rgba(0,0,0,0.5)",
    display: "flex",
    flexDirection: "column",
    gap: "25px",
  },

  header: {
    textAlign: "center",
  },

  title: {
    margin: 0,
    fontSize: "26px",
    fontWeight: "600",
    color: "#0ea5a4", // teal accent
  },

  subtitle: {
    marginTop: "8px",
    fontSize: "14px",
    color: "#94a3b8",
  },

  form: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },

  input: {
    padding: "13px",
    borderRadius: "12px",
    border: "1px solid rgba(255,255,255,0.08)",
    fontSize: "14px",
    outline: "none",
    backgroundColor: "#0f172a",
    color: "#e5e7eb",
  },

  button: {
    marginTop: "10px",
    padding: "13px",
    borderRadius: "12px",
    border: "none",
    backgroundColor: "#0ea5a4",
    color: "#fff",
    fontWeight: "600",
    fontSize: "14px",
    cursor: "pointer",
    transition: "0.3s",
  },

  buttonDisabled: {
    marginTop: "10px",
    padding: "13px",
    borderRadius: "12px",
    border: "none",
    backgroundColor: "#334155",
    color: "#94a3b8",
    fontWeight: "600",
    cursor: "not-allowed",
  },

  secondaryText: {
    textAlign: "center",
    fontSize: "13px",
    color: "#94a3b8",
  },

  link: {
    color: "#0ea5a4",
    cursor: "pointer",
    fontWeight: "500",
  },
};