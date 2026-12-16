import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import "./VaccineForm.css";

function Vaccine() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [allotments, setAllotments] = useState([]);
  const [records, setRecords] = useState([]);
  const [message, setMessage] = useState("");
  const [rescheduleId, setRescheduleId] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({ Type: "hospital", RescheduleDate: "" });

  const [form, setForm] = useState({
    Pid: "",
    PatientName: "",
    VaccineName: "",
    VaccineDate: "",
    Description: "",
    Hid: "",
    HospitalName: "",
  });

  useEffect(() => {
    fetchPatients();
    fetchHospitals();
    fetchAllotments();
    fetchRecords();
  }, []);

  const fetchPatients = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/patients");
      setPatients(res.data.patients || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchHospitals = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/hospitals");
      setHospitals(res.data.hospitals || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAllotments = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/allotments");
      setAllotments(res.data.allotments || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRecords = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/vaccines");
      setRecords(res.data.vaccines || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handlePatientChange = (e) => {
    const pid = Number(e.target.value);
    const patient = patients.find(p => p.Pid === pid);
    const allotmentEntry = allotments.find(a => a.Pid === pid);

    setForm({
      ...form,
      Pid: pid,
      PatientName: patient?.Patientname || "",
      Hid: allotmentEntry?.Hid || 0,
      HospitalName: hospitals.find(h => h.Hid === allotmentEntry?.Hid)?.Hospitalname || "",
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.Pid || !form.VaccineName || !form.VaccineDate) {
      setMessage("❌ Please fill all required fields");
      return;
    }

    const payload = {
      Pid: Number(form.Pid),
      PatientName: form.PatientName,
      VaccineName: form.VaccineName,
      VaccineDate: form.VaccineDate,
      Description: form.Description,
      Hid: Number(form.Hid),
      HospitalName: form.HospitalName,
      Type: "hospital",
      Status: "Pending",
    };

    try {
      const res = await axios.post("http://localhost:5000/api/vaccine", payload);
      if (res.data.success) {
        setMessage(`📩 ${res.data.message}`);
      } else {
        setMessage(``);
      }

      setForm({
        Pid: "",
        PatientName: "",
        VaccineName: "",
        VaccineDate: "",
        Description: "",
        Hid: "",
        HospitalName: "",
      });
      fetchRecords();
    } catch (err) {
      console.error("Submit error:", err);
      setMessage("❌ Failed to save record or send SMS");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/vaccine/${id}`);
      setMessage("✅ Record deleted successfully!");
      fetchRecords();
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to delete record.");
    }
  };

  const handleRescheduleClick = (id, currentType, currentDate) => {
    setRescheduleId(id);
    setRescheduleForm({
      Type: currentType || "hospital",
      RescheduleDate: currentDate || "",
    });
  };

  const handleRescheduleChange = (e) => {
    const { name, value } = e.target;
    setRescheduleForm({ ...rescheduleForm, [name]: value });
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { Type: rescheduleForm.Type, RescheduleDate: rescheduleForm.RescheduleDate };
      await axios.put(`http://localhost:5000/api/vaccine/reschedule/${rescheduleId}`, payload);
      setMessage("✅ Vaccine rescheduled successfully!");
      setRescheduleId(null);
      fetchRecords();
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to reschedule");
    }
  };

  const handleNotify = async (ScheduleID) => {
    try {
      const res = await axios.post(`http://localhost:5000/api/vaccine/notify/${ScheduleID}`);
      if (res.data.success) {
        setMessage(`📩 ${res.data.message}`);
      } else {
        setMessage(`❌ ${res.data.message}`);
      }
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to send SMS");
    }
  };

  // Helper: add 1 day to a date string
  const addOneDay = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    date.setDate(date.getDate() + 1);
    return date.toISOString().split("T")[0];
  };

  return (
    <div className="patient-container">
      <button className="back-btn" onClick={() => navigate("/health-main")}>⬅ Back to Dashboard</button>
      <h2>Vaccine Form</h2>
      {message && <p className={`message ${message.includes("❌") ? "error" : ""}`}>{message}</p>}

      <form onSubmit={handleSubmit}>
        <label>Patient Name:</label>
        <select value={form.Pid || ""} onChange={handlePatientChange} required>
          <option value="">Select Patient</option>
          {patients.map((p) => (
            <option key={p.Pid} value={p.Pid}>{p.Patientname}</option>
          ))}
        </select>

        <label>Vaccine Name:</label>
        <input type="text" name="VaccineName" value={form.VaccineName || ""} onChange={handleChange} required />

        <label>Vaccine Date:</label>
        <input type="date" name="VaccineDate" value={form.VaccineDate || ""} onChange={handleChange} required />

        <label>Description:</label>
        <textarea name="Description" value={form.Description || ""} onChange={handleChange}></textarea>

        <button type="submit">Save</button>
      </form>

      <h2>Vaccine Records</h2>
      <table className="patient-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Patient</th>
            <th>Vaccine</th>
            <th>Date</th>
            <th>Description</th>
            <th>Status / Reschedule</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {records.length ? records.map((r) => (
            <tr key={r.ScheduleID}>
              <td>{r.ScheduleID}</td>
              <td>{r.PatientName}<br/><small>ID: {r.Pid}</small></td>
              <td>{r.VaccineName}</td>
              <td>{addOneDay(r.VaccineDate)}</td>
              <td>{r.Description || "-"}</td>
              <td>
                <span className={
                  r.Status === "Vac Done" ? "status-done" :
                  r.Status === "Pending" ? "status-pending" : "status-reschedule"
                }>
                  {r.Status || "-"}
                </span>
                <br/>
                {r.RescheduleDate && <small>{addOneDay(r.RescheduleDate)} ({r.Type})</small>}
              </td>
              <td>
                {r.Status !== "Vac Done" && (
                  <>
                    <button onClick={() => handleRescheduleClick(r.ScheduleID, r.Type, r.RescheduleDate)}>Reschedule</button>
                    <button onClick={() => handleNotify(r.ScheduleID)}>Notify</button>
                  </>
                )}
                <button onClick={() => handleDelete(r.ScheduleID)}>Delete</button>
              </td>
            </tr>
          )) : (
            <tr><td colSpan="7">No records available</td></tr>
          )}
        </tbody>
      </table>

      {rescheduleId && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Reschedule Vaccine</h3>
            <form onSubmit={handleRescheduleSubmit}>
              <label>
                Type:
                <select name="Type" value={rescheduleForm.Type} onChange={handleRescheduleChange}>
                  <option value="hospital">Hospital</option>
                  <option value="home">Home</option>
                </select>
              </label>

              <label>
                Reschedule Date:
                <input type="date" name="RescheduleDate" value={addOneDay(rescheduleForm.RescheduleDate)} onChange={handleRescheduleChange} required />
              </label>

              <button type="submit">Save Reschedule</button>
              <button type="button" onClick={() => setRescheduleId(null)}>Cancel</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Vaccine;
