import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./HealthCareLogin.css"; // CSS file for styling

export default function HealthCareLogin() {
  const [userid, setUserid] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Call server API
    const response = await fetch("http://localhost:5000/api/healthcare-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userid, password }),
    });

    const data = await response.json();
    if (data.success) {
      navigate("/health-main");
    } else {
      setError(data.message);
    }
  };

  return (
    <div className="login-page">
      {/* Navbar */}
      <nav className="navbar">
        <div className="logo">Healthcare Management</div>
        <ul className="menu">
          <li><Link to="/">Home</Link></li>
          <li><Link to="/healthcare-login" className="active">Health Care Login</Link></li>
          <li><Link to="/hospital-login">Hospital Login</Link></li>
        </ul>
      </nav>

      {/* Login Form */}
      <div className="login-form-container">
        <h1>Health Care Login</h1>
        {error && <p className="error">{error}</p>}
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="User ID"
            value={userid}
            onChange={(e) => setUserid(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit">Login</button>
        </form>
      </div>
       {/* Footer */}
      <footer className="footer">
        <p>© {new Date().getFullYear()} Healthcare Management. All rights reserved.</p>
      </footer>
    </div>
  );
}
