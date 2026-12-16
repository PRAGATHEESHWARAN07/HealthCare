import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Patient.css";

export default function PatientAllotment() {
  const [patients, setPatients] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [allotments, setAllotments] = useState([]);
  const [selectedPid, setSelectedPid] = useState("");
  const [selectedHid, setSelectedHid] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  // ================== Fetch Data ==================
  const fetchPatients = async () => {
    const res = await fetch("http://localhost:5000/api/patients");
    const data = await res.json();
    if (data.success) setPatients(data.patients);
  };

  const fetchHospitals = async () => {
    const res = await fetch("http://localhost:5000/api/hospitals");
    const data = await res.json();
    if (data.success) setHospitals(data.hospitals);
  };

  const fetchAllotments = async () => {
    const res = await fetch("http://localhost:5000/api/allotments");
    const data = await res.json();
    if (data.success) setAllotments(data.allotments);
  };

  useEffect(() => {
    fetchPatients();
    fetchHospitals();
    fetchAllotments();
  }, []);

  // ================== Submit Allotment ==================
  const handleAllot = async (e) => {
    e.preventDefault();
    if (!selectedPid || !selectedHid) {
      setMessage("❌ Please select patient and hospital");
      return;
    }

    const res = await fetch("http://localhost:5000/api/allot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ Pid: selectedPid, Hid: selectedHid }),
    });
    const data = await res.json();
    setMessage(data.message || "✅ Allotment successful!");
    setSelectedPid("");
    setSelectedHid("");
    fetchAllotments();
  };

  // ================== Delete Allotment ==================
  const handleDelete = async (id) => {
  if (!window.confirm("Are you sure you want to delete this allotment?")) return;

  try {
    const res = await fetch(`http://localhost:5000/api/allotments/${id}`, {
      method: "DELETE",
    });
    const data = await res.json();

    if (data.success) {
      setMessage("✅ Allotment deleted successfully!");
      fetchAllotments(); // Refresh allotments table
    } else {
      setMessage(data.message || "❌ Failed to delete allotment.");
    }
  } catch (err) {
    console.error(err);
    setMessage("❌ Failed to delete allotment.");
  }
};


  return (
    <div className="patient-container">
      <button className="back-btn" onClick={() => navigate("/health-main")}>
        ⬅ Back to Dashboard
      </button>

      <h2>Patient Allotment</h2>

      {message && <p className="message">{message}</p>}

      {/* ================== Allotment Form ================== */}
      <form onSubmit={handleAllot} style={{ marginBottom: "20px" }}>
        <label>Patient:</label>
        <select
          value={selectedPid}
          onChange={(e) => setSelectedPid(e.target.value)}
          required
        >
          <option value="">Select Patient</option>
          {patients.map((p) => (
            <option key={p.Pid} value={p.Pid}>
              {p.Patientname} ({p.Mob})
            </option>
          ))}
        </select>

        <label>Hospital:</label>
        <select
          value={selectedHid}
          onChange={(e) => setSelectedHid(e.target.value)}
          required
        >
          <option value="">Select Hospital</option>
          {hospitals.map((h) => (
            <option key={h.Hid} value={h.Hid}>
              {h.Hospitalname} ({h.Mob})
            </option>
          ))}
        </select>

        <button type="submit" style={{ marginTop: "10px" }}>Allot</button>
      </form>

      {/* ================== Allotments Table ================== */}
      <table className="patient-table">
        <thead>
          <tr>
            <th>Aid</th>
            <th>Patient</th>
            <th>Patient Mobile</th>
            <th>Hospital</th>
            <th>Hospital Mobile</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {allotments.length ? (
            allotments.map((a) => (
              <tr key={a.Aid}>
                <td>{a.Aid}</td>
                <td>{a.Patientname}</td>
                <td>{a.PatientMob}</td>
                <td>{a.Hospitalname}</td>
                <td>{a.HospitalMob}</td>
                <td>
                  <button
                    onClick={() => handleDelete(a.Aid)}
                    style={{ background: "red", color: "white" }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6">No allotments available</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
