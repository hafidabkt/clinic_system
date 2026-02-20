import { useEffect, useState } from "react";
import api from "../services/api"; // axios instance

export default function TestAPI() {
  const [message, setMessage] = useState("");

  useEffect(() => {
      api.get("/test")
      .then((res) => setMessage(res.data.message))
      .catch((err) => setMessage("Error: " + err.message));
  }, []);

  return (
    <div>
      <h1>API Test</h1>
      <p>{message}</p>
    </div>
  );
}
