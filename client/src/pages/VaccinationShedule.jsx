import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./VaccinationShedule.css";
import hospitalBg from "../assets/background.jpg";

function Schedule() {
  const navigate = useNavigate();
  const [hospitalId, setHospitalId] = useState(null);
  const [hospitalName, setHospitalName] = useState("");
  const [schedules, setSchedules] = useState([]);
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState("all");
  const [message, setMessage] = useState("");

  // Helper to add 1 day
  const addOneDay = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    date.setDate(date.getDate() + 1);
    return date.toISOString().split("T")[0];
  };

  // Load hospital info from localStorage
  useEffect(() => {
    const storedId = localStorage.getItem("hospitalId");
    const storedName = localStorage.getItem("hospitalName");
    if (storedId) {
      setHospitalId(storedId);
      setHospitalName(storedName || "");
    }
  }, []);

  // Fetch schedules whenever hospitalId changes
  useEffect(() => {
    if (hospitalId) fetchData();
  }, [hospitalId]);

  const fetchData = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/vaccines`);
      const allSchedules = res.data.vaccines || [];

      // Filter schedules for this hospital
      const filteredSchedules = allSchedules.filter(
        (s) => String(s.Hid) === String(hospitalId)
      );
      setSchedules(filteredSchedules);

      // Extract unique patients for dropdown
      const uniquePatients = [...new Set(filteredSchedules.map((s) => s.Pid))];
      setPatients(uniquePatients);

      setMessage("");
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to fetch data from server");
    }
  };

  // Mark vaccine as done
  const handleVacDone = async (ScheduleID) => {
    try {
      await axios.put(`http://localhost:5000/api/vaccine/status/${ScheduleID}`, {
        status: "Vac Done",
      });
      fetchData();
      setMessage("✅ Vaccine marked as done!");
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to update status");
    }
  };

  // Mark vaccine as rescheduled
  const handleReschedule = async (ScheduleID) => {
    try {
      await axios.put(`http://localhost:5000/api/vaccine/reschedule/${ScheduleID}`, {
        status: "Rescheduled",
      });
      fetchData();
      setMessage("✅ Vaccine marked as rescheduled!");
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to reschedule");
    }
  };

  // Send SMS notification
  const handleSendSMS = async (ScheduleID) => {
    try {
      const res = await axios.post(`http://localhost:5000/api/send-sms/${ScheduleID}`);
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

  // Filter schedules by selected patient
  const displayedSchedules =
    selectedPatient === "all"
      ? schedules
      : schedules.filter((s) => String(s.Pid) === String(selectedPatient));

  return (
    <div
      className="schedule-background"
      style={{ backgroundImage: `url(${hospitalBg})` }}
    >
      <div className="schedule-container">
        <button className="back-btn" onClick={() => navigate("/hospital-main")}>
          ⬅ Back to Dashboard
        </button>

        <h2 style={{ color: "#fff" }}>{hospitalName} - Vaccine Schedule</h2>
        {message && <p className="message">{message}</p>}

        {/* Vaccine Schedule Table */}
        <table className="schedule-table">
          <thead>
            <tr>
              <th>Schedule ID</th>
              <th>Patient ID</th>
              <th>Patient Name</th>
              <th>Vaccine Name</th>
              <th>Vaccine Date</th>
              <th>Rescheduled Date</th>
              <th>Type</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {displayedSchedules.length > 0 ? (
              displayedSchedules.map((s) => {
                const vaccineDate = addOneDay(s.VaccineDate) || "-";
                const rescheduleDate = addOneDay(s.RescheduleDate) || "-";
                const type = s.Type || "-";

                return (
                  <tr
                    key={s.ScheduleID}
                    className={
                      s.Status === "Vac Done"
                        ? "done-row"
                        : s.Status === "Rescheduled"
                        ? "reschedule-row"
                        : ""
                    }
                  >
                    <td>{s.ScheduleID}</td>
                    <td>{s.Pid}</td>
                    <td>{s.PatientName}</td>
                    <td>{s.VaccineName}</td>
                    <td>{vaccineDate}</td>
                    <td>{rescheduleDate}</td>
                    <td>{type}</td>
                    <td>{s.Status || "Pending"}</td>
                    <td>
                      {s.Status !== "Vac Done" && (
                        <>
                          <button
                            className="green-btn"
                            onClick={() => handleVacDone(s.ScheduleID)}
                          >
                            Vac Done
                          </button>
                          <button
                            className="yellow-btn"
                            onClick={() => handleReschedule(s.ScheduleID)}
                          >
                            Reschedule
                          </button>
                          <button
                            className="blue-btn"
                            onClick={() => handleSendSMS(s.ScheduleID)}
                          >
                            Notify
                          </button>
                        </>
                      )}
                      {s.Status === "Vac Done" && <span className="done-notify"></span>}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="9">No schedules available</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Schedule;
