import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Allotedpat.css";

export default function AllottedPatients() {
  const [patients, setPatients] = useState([]);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const hospitalId = localStorage.getItem("hospitalId");

  useEffect(() => {
    if (!hospitalId) {
      setMessage("❌ Hospital ID not found. Please login again.");
      return;
    }

    const fetchAllottedPatients = async () => {
      try {
        const res = await fetch(
          `http://localhost:5000/api/allotted-patients/${hospitalId}`
        );
        const data = await res.json();
        if (data.success) {
          setPatients(data.patients);
        } else {
          setMessage("❌ Failed to fetch patients");
        }
      } catch (error) {
        console.error(error);
        setMessage("❌ Server error");
      }
    };

    fetchAllottedPatients();
  }, [hospitalId]);

  return (  
      
    <div className="allotted-container">
      <button className="back-btn" onClick={() => navigate("/hospital-main")}>
        ⬅ Back to Dashboard
      </button>

      <h2>Allotted Patients</h2>
      {message && <p className="message">{message}</p>}

      <table className="patient-table">
        <thead>
          <tr>
            <th>Pid</th>
            <th>Patient Name</th>
            <th>Mobile</th>
            <th>Father Name</th>
            <th>DOB</th>
          </tr>
        </thead>
        <tbody>
          {patients.length ? (
            patients.map((p) => (
              <tr key={p.Pid}>
                <td>{p.Pid}</td>
                <td>{p.Patientname}</td>
                <td>{p.Mob}</td>
                <td>{p.Fathername}</td>
                <td>{p.DOB}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5">No patients allotted</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
