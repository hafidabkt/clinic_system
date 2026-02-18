import React from "react";
import { Link } from "react-router-dom";

export default function Unauthorized() {
  return (
    <div>
      <h1>Unauthorized</h1>
      <p>You do not have access to this page.</p>
      <Link to="/">Go to Login</Link>
    </div>
  );
}
