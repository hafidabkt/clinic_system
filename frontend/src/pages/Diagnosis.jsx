import React, { useContext } from "react";
import { AuthContext } from "../contexts/AuthContext";

export default function Diagnosis() {
  const { user } = useContext(AuthContext);

  return (
    <div>
      <h1>Diagnosis Page</h1>
      {user ? (
        <p>User {user.username} can access diagnosis features.</p>
      ) : (
        <p>You need to login to access this page.</p>
      )}
    </div>
  );
}
