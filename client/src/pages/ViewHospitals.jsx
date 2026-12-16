import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ViewHospitals.css"; // separate CSS file for styling

export default function ViewHospitals() {
  const [hospitals, setHospitals] = useState([]);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  // Fetch hospital data
  const fetchHospitals = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/get-hospitals");
      const data = await response.json();
      if (data.success) {
        setHospitals(data.hospitals);
      } else {
        setMessage("❌ Failed to fetch hospitals");
      }
    } catch (error) {
      console.error(error);
      setMessage("❌ Server error");
    }
  };

  useEffect(() => {
    fetchHospitals();
  }, []);

  return (
    <div className="hospital-table-container">
      <div className="header-row">
        <h2>🏥 All Hospitals</h2>
        <button className="back-btn" onClick={() => navigate("/health-main")}>
          ⬅ Back to Dashboard
        </button>
      </div>

      {message && <p className="error">{message}</p>}

      <div className="table-wrapper">
        <table className="hospital-table">
          <thead>
            <tr>
              <th>Hid</th>
              <th>Userid</th>
              <th>Hospital Name</th>
              <th>Address</th>
              <th>Mobile</th>
              <th>Email</th>
            </tr>
          </thead>
          <tbody>
            {hospitals.map((h) => (
              <tr key={h.Hid}>
                <td>{h.Hid}</td>
                <td>{h.Userid}</td>
                <td>{h.Hospitalname}</td>
                <td>{h.Address}</td>
                <td>{h.Mob}</td>
                <td>{h.Email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
