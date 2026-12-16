import React from "react";
import { useNavigate } from "react-router-dom";
import "./HealthMain.css"; // CSS file for styling

export default function HealthMain() {
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate("/healthcare-login"); // redirect to login page
  };

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <aside className="sidebar">
        <h2 className="logo">Healthcare</h2>
        <ul className="menu">
          <li onClick={() => navigate("/add-patient")}>➕ Add Patient</li>
          <li onClick={() => navigate("/view-hospitals")}>🏥 View Hospitals</li>
          <li onClick={() => navigate("/PatientAllotment")}>➕Patient Allotment </li>
          <li onClick={() => navigate("/send-notification")}>📢 Send Notification</li>
          <li onClick={handleLogout} className="logout">🚪 Logout</li>
        </ul>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="header">
          <h1>Healthcare Dashboard</h1>
        </header>
        <section className="welcome">
          <h2>Welcome to the Health Care Management System</h2>
          <p>Select an option from the menu to proceed.</p>
        </section>
      </main>
    </div>
  );
}



