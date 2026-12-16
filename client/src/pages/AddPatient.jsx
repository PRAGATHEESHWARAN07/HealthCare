import React, { useState, useEffect } from "react";
import "./AddPatient.css";

import { useNavigate } from "react-router-dom";

export default function AddPatient() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    Patientname: "",
    DOB: "",
    Fathername: "",
    Address: "",
    Mob: "",
    Emailid: "",
  });

  const [message, setMessage] = useState("");
  const [patients, setPatients] = useState([]); // store all patients

  // Fetch all patients from server
  const fetchPatients = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/get-patients");
      const data = await response.json();
      if (data.success) setPatients(data.patients);
    } catch (error) {
      console.error("Error fetching patients:", error);
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchPatients();
  }, []);

  // Handle input change
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("http://localhost:5000/api/add-patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await response.json();

      if (data.success) {
        setMessage("✅ Patient registered successfully!");
        setFormData({
          Patientname: "",
          DOB: "",
          Fathername: "",
          Address: "",
          Mob: "",
          Emailid: "",
        });
        fetchPatients(); // refresh patient list
      } else {
        setMessage("❌ Failed to register patient.");
      }
    } catch (error) {
      console.error(error);
      setMessage("❌ Server error!");
    }
  };

  // Delete patient
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this patient?")) return;

    try {
      const response = await fetch(`http://localhost:5000/api/delete-patient/${id}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (data.success) {
        setMessage("✅ Patient deleted successfully!");
        fetchPatients();
      } else {
        setMessage("❌ Failed to delete patient.");
      }
    } catch (error) {
      console.error(error);
      setMessage("❌ Server error!");
    }
  };

  return (
    <div className="patient-form-container">

      <button
  style={{ marginBottom: "20px", padding: "10px 20px", background: "#3498db", color: "#fff", border: "none", borderRadius: "5px", cursor: "pointer" }}
  onClick={() => navigate("/health-main")}
>
  ⬅ Back to Dashboard
</button>


      <h2>Register Patient</h2>
      {message && <p className="message">{message}</p>}

      {/* Form */}
      <form onSubmit={handleSubmit} className="patient-form">
        <input
          type="text"
          name="Patientname"
          placeholder="Patient Name"
          value={formData.Patientname}
          onChange={handleChange}
          required
        />
        <input
          type="date"
          name="DOB"
          value={formData.DOB}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="Fathername"
          placeholder="Father's Name"
          value={formData.Fathername}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="Address"
          placeholder="Address"
          value={formData.Address}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="Mob"
          placeholder="Mobile Number"
          value={formData.Mob}
          onChange={handleChange}
          required
        />
        <input
          type="email"
          name="Emailid"
          placeholder="Email ID"
          value={formData.Emailid}
          onChange={handleChange}
          required
        />
        <button type="submit">Add Patient</button>
      </form>

      {/* Patient Table */}
      <h2 style={{ marginTop: "40px" }}>All Patients</h2>
<div className="table-responsive">
  <table className="patient-table">
    <thead>
      <tr>
        <th>ID</th>
        <th>Name</th>
        <th>DOB</th>
        <th>Father's Name</th>
        <th>Address</th>
        <th>Mobile</th>
        <th>Email</th>
        <th>Actions</th>
      </tr>
    </thead>
    <tbody>
      {patients.map((p) => (
        <tr key={p.Pid}>
          <td>{p.Pid}</td>
          <td>{p.Patientname}</td>
          <td>{p.DOB}</td>
          <td>{p.Fathername}</td>
          <td>{p.Address}</td>
          <td>{p.Mob}</td>
          <td>{p.Emailid}</td>
          <td>
            <button onClick={() => handleDelete(p.Pid)}>Delete</button>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>


    </div>
  );
}
