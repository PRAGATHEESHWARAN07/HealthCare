import React from "react";
import { useNavigate } from "react-router-dom";
import "./HospitalMain.css";

export default function HospitalMain() {
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate("/hospital-login"); // redirect to hospital login page
  };

  return (
    <div className="hospital-dashboard">
      {/* Sidebar */}
      <aside className="sidebar">
        <h2 className="logo">🏥 Hospital Dashboard</h2>
        <ul className="menu">
          <li onClick={() => navigate("/AllottedPatients")}>🧾 View Allotted Patients</li>
          <li onClick={() => navigate("/vaccination-schedule")}>💉 Vaccination Schedule</li>
          <li onClick={handleLogout} className="logout">🚪 Logout</li>
        </ul>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="header">
          <h1>Hospital Dashboard</h1>
        </header>
        <section className="welcome">
          <h2>Welcome to the Health Care Management</h2>
          <p>Select an option from the menu to proceed.</p>
        </section>
      </main>
    </div>
  );
}
