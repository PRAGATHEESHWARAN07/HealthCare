const express = require("express");
const cors = require("cors");
const app = express();
const mysql = require("mysql2");
const twilio = require("twilio");

const PORT = 5000;

app.use(cors());
app.use(express.json());


// ✅ Twilio Config
const accountSid = "AC511b9ff20ed2bb406dbeaf3cab083474"; // Replace with your SID
const authToken = "819247dec6965a061264e3713a9b0bc5";   // Replace with your Auth Token
const twilioClient = twilio(accountSid, authToken);

// Health Care login API
app.post("/api/healthcare-login", (req, res) => {
  const { userid, password } = req.body;

  if (userid === "admin" && password === "admin") {
    res.json({ success: true });
  } else {
    res.json({ success: false, message: "Invalid User ID or Password" });
  }
});


// MySQL Connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "Healthcare",  // Create this database beforehand
});

db.connect((err) => {
  if (err) throw err;
  console.log("Connected to MySQL database.");
});

// Hospital Registration API
app.post("/api/hospital-register", (req, res) => {
  const { Userid, Pwd, Hospitalname, Address, Mob, Email } = req.body;

  const query = `INSERT INTO hospital (Userid, Pwd, Hospitalname, Address, Mob, Email) VALUES (?, ?, ?, ?, ?, ?)`;
  db.query(query, [Userid, Pwd, Hospitalname, Address, Mob, Email], (err, result) => {
    if (err) {
      console.error(err);
      return res.json({ success: false, message: "Error saving hospital." });
    }
    res.json({ success: true });
  });
});

// ✅ Hospital Login API
app.post("/api/hospital-login", (req, res) => {
  const { userid, password } = req.body;

  const query = "SELECT * FROM hospital WHERE Userid = ? AND Pwd = ?";
  db.query(query, [userid, password], (err, results) => {
    if (err) {
      console.error("❌ Error during login:", err);
      return res.json({ success: false, message: "Server error. Try again later." });
    }

    if (results.length > 0) {
      const hospital = results[0];
      res.json({ 
        success: true, 
        message: "Login successful", 
        hospitalId: hospital.Hid,   // 👈 send Hid back
        hospitalName: hospital.Hospitalname 
      });
    } else {
      res.json({ success: false, message: "Invalid User ID or Password" });
    }
  });
});



app.post("/api/add-patients", (req, res) => {
  const { Patientname, DOB, Fathername, Address, Mob, Emailid } = req.body;

  const query = `INSERT INTO patient (Patientname, DOB, Fathername, Address, Mob, Emailid) 
                 VALUES (?, ?, ?, ?, ?, ?)`;

  db.query(query, [Patientname, DOB, Fathername, Address, Mob, Emailid], (err, result) => {
    if (err) {
      console.error("❌ Error inserting patient:", err);
      return res.json({ success: false, message: "Error saving patient" });
    }
    res.json({ success: true, message: "Patient registered successfully" });
  });
});


// Get all patients
app.get("/api/get-patients", (req, res) => {
  const query = "SELECT * FROM patient";
  db.query(query, (err, results) => {
    if (err) {
      console.error(err);
      return res.json({ success: false });
    }
    res.json({ success: true, patients: results });
  });
});

// Delete patient
app.delete("/api/delete-patient/:id", (req, res) => {
  const { id } = req.params;

  if (!id) return res.status(400).json({ success: false, message: "Patient ID required." });

  // First delete related allotments
  const deleteAllotments = "DELETE FROM allotment WHERE Pid = ?";
  db.query(deleteAllotments, [id], (err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ success: false, message: "Failed to delete related allotments." });
    }

    // Then delete patient
    const deletePatient = "DELETE FROM patient WHERE Pid = ?";
    db.query(deletePatient, [id], (err2, result) => {
      if (err2) {
        console.error(err2);
        return res.status(500).json({ success: false, message: "Failed to delete patient." });
      }

      res.json({ success: true, message: "✅ Patient and related allotments deleted!" });
    });
  });
});


// Get all hospitals
app.get("/api/get-hospitals", (req, res) => {
  const query = "SELECT * FROM hospital";
  db.query(query, (err, results) => {
    if (err) {
      console.error("❌ Error fetching hospitals:", err);
      return res.json({ success: false });
    }
    res.json({ success: true, hospitals: results });
  });
});


// Get all patients
app.get("/api/patients", (req, res) => {
  db.query("SELECT * FROM patient", (err, result) => {
    if (err) return res.status(500).json({ success: false, error: err });
    res.json({ success: true, patients: result });
  });
});

// Get all hospitals
app.get("/api/hospitals", (req, res) => {
  db.query("SELECT * FROM hospital", (err, result) => {
    if (err) return res.status(500).json({ success: false, error: err });
    res.json({ success: true, hospitals: result });
  });
});


// ✅ Allot patient to hospital + Send SMS + Voice Call
app.post("/api/allot", (req, res) => {
  const { Pid, Hid } = req.body;
  if (!Pid || !Hid) return res.status(400).json({ success: false, message: "Missing Pid or Hid" });

  // Insert allotment
  const sql = "INSERT INTO allotment (Pid, Hid) VALUES (?, ?)";
  db.query(sql, [Pid, Hid], (err, result) => {
    if (err) return res.status(500).json({ success: false, error: err });

    // ✅ Fetch patient & hospital details for SMS and call
    const fetchQuery = `
      SELECT p.Patientname, p.Mob AS PatientMob, h.Hospitalname 
      FROM patient p 
      JOIN hospital h ON h.Hid = ? 
      WHERE p.Pid = ?
    `;
    db.query(fetchQuery, [Hid, Pid], async (err2, rows) => {
      if (err2) return res.status(500).json({ success: false, error: err2 });

      if (rows.length > 0) {
        const { Patientname, PatientMob, Hospitalname } = rows[0];

        const smsMessage = `Hello ${Patientname}, you have been allotted to ${Hospitalname}. வணக்கம் ${Patientname}, உங்களுக்கு ${Hospitalname} மருத்துவமனை ஒதுக்கப்பட்டுள்ளது.`;
        const callMessage = `Hello ${Patientname}, this is to inform you that you have been allotted to ${Hospitalname}. Please contact the hospital for further details.`;

        try {
          // 1️⃣ Send SMS
          const sms = await twilioClient.messages.create({
            body: smsMessage,
            from: "+12202770259",
            to: `+91${PatientMob}`,
          });
          console.log("📩 SMS sent:", sms.sid);

          // 2️⃣ Make a voice call in English
          const call = await twilioClient.calls.create({
            twiml: `<Response><Say voice="alice">${callMessage}</Say></Response>`,
            from: "+12202770259",
            to: `+91${PatientMob}`,
          });
          console.log("📞 Call SID:", call.sid);

          res.json({
            success: true,
            message: "Patient allotted successfully, SMS & call sent!",
            smsSID: sms.sid,
            callSID: call.sid,
          });
        } catch (notificationErr) {
          console.error("❌ Notification failed:", notificationErr);
          res.status(500).json({
            success: true,
            message: "Patient allotted, but SMS or call failed.",
            error: notificationErr.message,
          });
        }
      } else {
        res.status(404).json({ success: false, message: "Patient or hospital not found." });
      }
    });
  });
});




// Get all allotments with patient + hospital details
app.get("/api/allotments", (req, res) => {
  const sql = `
    SELECT a.Aid, p.Pid, p.Patientname, p.Mob AS PatientMob, 
           h.Hospitalname, h.Mob AS HospitalMob
    FROM allotment a
    JOIN patient p ON a.Pid = p.Pid
    JOIN hospital h ON a.Hid = h.Hid
  `;
  db.query(sql, (err, result) => {
    if (err) return res.json({ success: false, error: err });
    res.json({ success: true, allotments: result });
  });
});


// Delete allotment
app.delete("/api/allotments/:Aid", (req, res) => {
  const { Aid } = req.params;
  db.query("DELETE FROM allotment WHERE Aid = ?", [Aid], (err, result) => {
    if (err) return res.json({ success: false, error: err });
    res.json({ success: true, message: "Allotment deleted!" });
  });
});


// Get all patients allotted to a hospital by hospital ID (from session/login)
app.get("/api/allotted-patients/:hid", (req, res) => {
  const { hid } = req.params;

  const sql = `
    SELECT p.Pid, p.Patientname, p.Mob, p.Fathername, p.DOB
    FROM allotment a
    JOIN patient p ON a.Pid = p.Pid
    WHERE a.Hid = ?
  `;

  db.query(sql, [hid], (err, result) => {
    if (err) {
      console.error("❌ Error fetching allotted patients:", err);
      return res.status(500).json({ success: false, message: "Server error" });
    }
    res.json({ success: true, patients: result });
  });
});






//----------------------------------------------------------------------------------------------------//

//-------------------------from this----------------------------------------------------------//

//------------------------------------shedule the patient to hospital-----------------------------//


// ----------------- PATIENTS -----------------

// Get all patients
// Fetch patients
app.get("/api/patients", (req, res) => {
  const sql = "SELECT Pid, Patientname FROM patient ORDER BY Patientname ASC";
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: "Failed to fetch patients", error: err });
    res.json({ patients: results });
  });
});

// Fetch hospitals
app.get("/api/hospitals", (req, res) => {
  const sql = "SELECT Hid, Hospitalname FROM hospital ORDER BY Hospitalname ASC";
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: "Failed to fetch hospitals", error: err });
    res.json({ hospitals: results });
  });
});

// Fetch allotments
app.get("/api/allotments", (req, res) => {
  const sql = "SELECT * FROM allotment";
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: "Failed to fetch allotments", error: err });
    res.json({ allotments: results });
  });
});

// Fetch vaccine records
app.get("/api/vaccines", (req, res) => {
  const sql = "SELECT * FROM vaccineschedules ORDER BY ScheduleID DESC";
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: "Failed to fetch vaccines", error: err });
    res.json({ vaccines: results });
  });
});

// Add vaccine schedule
app.post("/api/vaccine", (req, res) => {
  let { Pid, PatientName, VaccineName, VaccineDate, Description, Hid, HospitalName, Type, Status } = req.body;

  // Auto-fetch Hid if missing
  if (!Hid || Hid === 0) {
    const sqlAllotment = "SELECT Hid FROM allotment WHERE Pid = ?";
    db.query(sqlAllotment, [Pid], (err, allot) => {
      if (err) return res.status(500).json({ message: "Failed to fetch allotment", error: err });
      if (!allot.length) return res.status(400).json({ message: "Patient not allotted to any hospital" });

      Hid = allot[0].Hid;

      const sqlHospital = "SELECT Hospitalname FROM hospital WHERE Hid = ?";
      db.query(sqlHospital, [Hid], (err, hosp) => {
        if (err) return res.status(500).json({ message: "Failed to fetch hospital", error: err });
        HospitalName = hosp[0].Hospitalname;

        insertVaccine();
      });
    });
  } else {
    insertVaccine();
  }

  function insertVaccine() {
    const sql = `
      INSERT INTO vaccineschedules
        (Pid, PatientName, VaccineName, VaccineDate, Description, Status, Hid, Type, HospitalName)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    db.query(sql, [
      Pid,
      PatientName,
      VaccineName,
      VaccineDate,
      Description || null,
      Status || "Pending",
      Hid,
      Type || "hospital",
      HospitalName || "",
    ], (err, result) => {
      if (err) return res.status(500).json({ message: "Failed to save record", error: err });
      res.json({ message: "Record saved successfully", id: result.insertId });
    });
  }
});










// Save vaccine and send SMS + make a voice call
app.post("/api/send-sms", async (req, res) => {
  const { PatientName, PatientMob, VaccineName, VaccineDate } = req.body;
  console.log("📩 Incoming payload:", req.body);

  if (!PatientName || !PatientMob || !VaccineName || !VaccineDate) {
    return res.status(400).json({
      success: false,
      message: "Missing required fields.",
    });
  }

  const formattedDate = new Date(VaccineDate).toLocaleDateString();

  // Prepare message bodies
  const englishMsg = `Hello ${PatientName}, your vaccine "${VaccineName}" is scheduled on ${formattedDate}. Please contact the hospital.`;
  const tamilMsg = `வணக்கம் ${PatientName}, உங்கள் தடுப்பூசி "${VaccineName}" ${formattedDate} அன்று நிர்ணயிக்கப்பட்டுள்ளது. தயவுசெய்து மருத்துவமனை தொடர்பு கொள்ளவும்.`;

  try {
    // 1️⃣ Send both SMS in parallel
    const [englishSMS, tamilSMS] = await Promise.all([
      twilioClient.messages.create({
        body: englishMsg,
        from: "+12202770259",
        to: `+91${PatientMob}`,
      }),
      twilioClient.messages.create({
        body: tamilMsg,
        from: "+12202770259",
        to: `+91${PatientMob}`,
      }),
    ]);

    console.log("✅ English SMS SID:", englishSMS.sid);
    console.log("✅ Tamil SMS SID:", tamilSMS.sid);

    // 2️⃣ Make a voice call in English
    const call = await twilioClient.calls.create({
      twiml: `<Response><Say voice="alice">Hello ${PatientName}, this is a reminder that your vaccine ${VaccineName} is scheduled on ${formattedDate}. Please contact the hospital.</Say></Response>`,
      from: "+12202770259",
      to: `+91${PatientMob}`,
    });

    console.log("📞 Call SID:", call.sid);

    res.json({
      success: true,
      message: "SMS and call sent successfully!",
      smsSID: { english: englishSMS.sid, tamil: tamilSMS.sid },
      callSID: call.sid,
    });
  } catch (err) {
    console.error("❌ Twilio error:", err);
    res.status(500).json({ success: false, message: "Notification failed", error: err.message });
  }
});







// Delete a vaccine schedule
app.delete("/api/vaccine/:id", (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM vaccineschedules WHERE ScheduleID = ?";
  db.query(sql, [id], (err) => {
    if (err) return res.status(500).json({ message: "Failed to delete record", error: err });
    res.json({ message: "Record deleted successfully" });
  });
});





//------------------------------schedule view by hospital fron admin---------//

app.get("/api/hospital/data/:Hid", (req, res) => {
  const { Hid } = req.params;

  const schedulesQuery = `
    SELECT v.ScheduleID, v.Pid, v.PatientName, v.VaccineName, v.VaccineDate, v.Status, h.HospitalName
    FROM VaccineSchedules v
    INNER JOIN allotment a ON v.Pid=a.Pid
    INNER JOIN hospital h ON a.Hid=h.Hid
    WHERE a.Hid=?
    ORDER BY v.ScheduleID DESC
  `;

  const patientsQuery = `
    SELECT a.Aid, p.Pid, p.PatientName, p.DOB, p.FatherName, p.Address, p.Mob, p.Emailid
    FROM allotment a
    JOIN patient p ON a.Pid=p.Pid
    WHERE a.Hid=?
    ORDER BY p.PatientName ASC
  `;

  db.query(schedulesQuery, [Hid], (err, schedules) => {
    if (err) return res.status(500).json({ message: "Error fetching schedules" });

    db.query(patientsQuery, [Hid], (err2, patients) => {
      if (err2) return res.status(500).json({ message: "Error fetching patients" });

      res.json({ schedules, patients });
    });
  });
});


//---------------------------------update status by hospital----------------------------------//
// ✅ Update vaccine status (Vac Done)
app.put("/api/vaccine/status/:id", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ message: "Status is required" });
  }

  const sql = "UPDATE VaccineSchedules SET Status=? WHERE ScheduleID=?";
  db.query(sql, [status, id], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Failed to update status" });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Schedule not found" });
    }
    res.json({ message: `Status updated to '${status}' successfully!` });
  });
});


//------------------------------------------------------------ updation on vaccination status on admin login--//

// ✅ Get all vaccine schedules with status, type, and reschedule date
app.get("/api/vaccines", (req, res) => {
  const sql = `
    SELECT ScheduleID, Pid, PatientName, VaccineName, VaccineDate, Description, Status, Type, RescheduleDate
    FROM VaccineSchedules
    ORDER BY ScheduleID DESC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error("❌ Error fetching vaccine schedules:", err);
      return res.status(500).json({
        success: false,
        message: "Server error while fetching schedules",
      });
    }

    res.json({
      success: true,
      vaccines: results,
    });
  });
});


// Update vaccine schedule with Type, RescheduleDate, Status='Rescheduled'
app.put("/api/vaccine/reschedule/:id", (req, res) => {
  const { id } = req.params;
  const { Type, RescheduleDate } = req.body;

  const sql = `UPDATE vaccineschedules SET Type=?, RescheduleDate=?, Status='Rescheduled' WHERE ScheduleID=?`;
  db.query(sql, [Type, RescheduleDate, id], (err) => {
    if (err) return res.status(500).json({ message: "Failed to reschedule", error: err });
    res.json({ message: "Rescheduled successfully" });
  });
});


// GET /api/vaccines
app.get("/vaccines", async (req, res) => {
  try {
    const sql = `
      SELECT v.ScheduleID, v.Pid, p.PatientName, v.VaccineName, v.VaccineDate,
             v.Description, v.Status, v.Type, v.RescheduleDate
      FROM VaccineSchedules v
      JOIN patient p ON v.Pid = p.Pid
      ORDER BY v.ScheduleID DESC
    `;
    const [rows] = await db.execute(sql);
    res.json({ vaccines: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch vaccine records" });
  }
});



// PUT /api/vaccine/status/:id
app.put("/api/vaccine/status/:id", (req, res) => {
  const scheduleId = req.params.id;
  const { status } = req.body;

  if (!status || !["Vac Done", "Rescheduled"].includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  const sql = `
    UPDATE vaccineschedules
    SET Status = ?
    WHERE ScheduleID = ?
  `;

  db.query(sql, [status, scheduleId], (err, result) => {
    if (err) return res.status(500).json({ message: "Failed to update status", error: err });
    res.json({ message: `Status updated to ${status}` });
  });
});



app.get("/api/vaccines", async (req, res) => {
  try {
    const sql = `
      SELECT v.ScheduleID, v.Pid, p.PatientName, v.VaccineName, v.VaccineDate,
             v.Description, v.Status, v.Type, v.RescheduleDate
      FROM VaccineSchedules v
      JOIN patient p ON v.Pid = p.Pid
      ORDER BY v.ScheduleID DESC
    `;
    const [rows] = await db.execute(sql);
    res.json({ vaccines: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch vaccine records" });
  }
});

// GET vaccine schedules for a particular hospital
app.get("/api/hospital/data/:Hid", async (req, res) => {
  const hospitalId = req.params.Hid;

  try {
    const [schedules] = await db.execute(
      `SELECT s.ScheduleID, s.Pid, p.PatientName, s.VaccineName, s.VaccineDate, 
              s.RescheduleDate, s.Type, s.Status
       FROM schedules s
       JOIN patient p ON s.Pid = p.Pid
       WHERE s.Hid = ?
       ORDER BY s.ScheduleID DESC`,
      [hospitalId]
    );

    res.json({ schedules });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

const cron = require("node-cron");







app.post("/api/send-sms/:ScheduleID", (req, res) => {
  const { ScheduleID } = req.params;

  const fetchSql = `
    SELECT v.ScheduleID, p.PatientName, p.Mob AS PatientMob, v.VaccineDate
    FROM VaccineSchedules v
    JOIN patient p ON v.Pid = p.Pid
    WHERE v.ScheduleID = ?
  `;

  db.query(fetchSql, [ScheduleID], async (err, rows) => {
    if (err)
      return res
        .status(500)
        .json({ success: false, message: "DB error", error: err });

    if (rows.length === 0)
      return res
        .status(404)
        .json({ success: false, message: "Schedule not found" });

    const { PatientName, PatientMob, VaccineDate } = rows[0];
    const formattedDate = new Date(VaccineDate).toISOString().split("T")[0];

    const englishMsg = `Hello ${PatientName}, your vaccine scheduled on ${formattedDate} was missed. Please contact the healthcare center for further information.`;
    const tamilMsg = `வணக்கம் ${PatientName}, உங்கள் தடுப்பூசி ${formattedDate} அன்று தவறிவிட்டது. மேலதிக தகவலுக்கு சுகாதார மையத்தை தொடர்பு கொள்ளவும்.`;

    try {
      // 1️⃣ Send both SMS in parallel
      const [englishSMS, tamilSMS] = await Promise.all([
        twilioClient.messages.create({
          body: englishMsg,
          from: "+12202770259",
          to: `+91${PatientMob}`,
        }),
        twilioClient.messages.create({
          body: tamilMsg,
          from: "+12202770259",
          to: `+91${PatientMob}`,
        }),
      ]);

      console.log("✅ English SMS SID:", englishSMS.sid);
      console.log("✅ Tamil SMS SID:", tamilSMS.sid);

      // 2️⃣ Make a voice call in English
      const call = await twilioClient.calls.create({
        twiml: `<Response><Say voice="alice">Hello ${PatientName}, your vaccine scheduled on ${formattedDate} was missed. Please contact the healthcare center for further information.</Say></Response>`,
        from: "+12202770259",
        to: `+91${PatientMob}`,
      });

      console.log("📞 Call SID:", call.sid);

      res.json({ 
        success: true, 
        message: `SMS and call sent to ${PatientName}`,
        smsSID: { english: englishSMS.sid, tamil: tamilSMS.sid },
        callSID: call.sid
      });
    } catch (notificationErr) {
      console.error("❌ Notification failed:", notificationErr);
      res.status(500).json({ success: false, message: "Notification failed", error: notificationErr.message });
    }
  });
});


// // Helper function to format date as YYYY-MM-DD
// function formatDate(date) {
//   const d = new Date(date);
//   const month = String(d.getMonth() + 1).padStart(2, "0");
//   const day = String(d.getDate()).padStart(2, "0");
//   const year = d.getFullYear();
//   return `${year}-${month}-${day}`;
// }

// // ----------------- Rescheduled Vaccine SMS Cron -----------------
// function formatDate(date) {
//   const d = new Date(date);
//   const month = String(d.getMonth() + 1).padStart(2, "0");
//   const day = String(d.getDate()).padStart(2, "0");
//   const year = d.getFullYear();
//   return `${year}-${month}-${day}`;
// }

// // Cron job: run daily at 1:30 PM
// cron.schedule("43 12 * * *", () => {
//   console.log("📅 Checking for rescheduled vaccines...");

//   // Fetch all rescheduled vaccines using ScheduleID and Status
//   const fetchRescheduledSql = `
//     SELECT ScheduleID, PatientName, Pid, VaccineName, RescheduleDate, Type, HospitalName
//     FROM vaccineschedules
//     WHERE Status = 'Rescheduled'
//   `;

//   db.query(fetchRescheduledSql, [], (err, rows) => {
//     if (err) return console.error("❌ DB error:", err);

//     if (!rows || rows.length === 0) {
//       console.log(" No rescheduled vaccines found.");
//       return;
//     }

//     rows.forEach(({ ScheduleID, PatientName, Pid, VaccineName, RescheduleDate, Type, HospitalName }) => {
//       // Optional: double-check by ScheduleID
//       const checkStatusSql = `SELECT Status FROM vaccineschedules WHERE ScheduleID = ?`;
//       db.query(checkStatusSql, [ScheduleID], (err2, result) => {
//         if (err2) return console.error("❌ DB error (status check):", err2);

//         if (result[0] && result[0].Status === "Rescheduled") {
//           // Get patient's mobile number
//           db.query("SELECT Mob FROM patient WHERE Pid = ?", [Pid], (err3, patientRows) => {
//             if (err3) return console.error("❌ DB error (patient):", err3);
//             if (!patientRows[0]) return console.log(`❌ Patient not found for Pid ${Pid}`);

//             const patientMob = patientRows[0].Mob;

//             // Send SMS
//             twilioClient.messages
//               .create({
//                 body: `Hello ${PatientName}, your vaccine ${VaccineName} has been rescheduled to ${formatDate(new Date(RescheduleDate))} (${Type}). Please take it at ${HospitalName}.`,
//                 from: "+12202770259",
//                 to: `+91${patientMob}`,
//               })
//               .then((message) => console.log(`📩 SMS sent to ${PatientName}:`, message.sid))
//               .catch((smsErr) => console.error("❌ SMS failed:", smsErr));
//           });
//         }
//       });
//     });
//   });
// });

// Send SMS for a specific vaccine schedule
app.post("/api/vaccine/notify/:ScheduleID", (req, res) => {
  const { ScheduleID } = req.params;

  // Fetch schedule and patient details
  const sql = `
    SELECT v.ScheduleID, v.VaccineName, v.RescheduleDate, v.Type, v.Hid, 
           p.PatientName, p.Mob AS PatientMob, v.VaccineDate
    FROM VaccineSchedules v
    JOIN patient p ON v.Pid = p.Pid
    WHERE v.ScheduleID = ?
  `;

  db.query(sql, [ScheduleID], async (err, rows) => {
    if (err) return res.status(500).json({ success: false, message: "DB error", error: err });
    if (rows.length === 0) return res.status(404).json({ success: false, message: "Schedule not found" });

    const { PatientName, PatientMob, VaccineName, RescheduleDate, Type, VaccineDate } = rows[0];

    // Determine which date to use
    const dateStr = RescheduleDate || VaccineDate || "scheduled date";
    const typeStr = Type || "hospital";

    const englishMsg = `Hello ${PatientName}, your vaccine "${VaccineName}" is scheduled on ${dateStr} (${typeStr}). Please contact your healthcare center.`;
    const tamilMsg = `வணக்கம் ${PatientName}, உங்கள் தடுப்பூசி "${VaccineName}" ${dateStr} (${typeStr}) அன்று நிர்ணயிக்கப்பட்டுள்ளது. தயவுசெய்து சுகாதார மையத்தை தொடர்பு கொள்ளவும்.`;

    try {
      // 1️⃣ Send both SMS
      const [englishSMS, tamilSMS] = await Promise.all([
        twilioClient.messages.create({
          body: englishMsg,
          from: "+12202770259",
          to: `+91${PatientMob}`,
        }),
        twilioClient.messages.create({
          body: tamilMsg,
          from: "+12202770259",
          to: `+91${PatientMob}`,
        }),
      ]);

      console.log("✅ English SMS SID:", englishSMS.sid);
      console.log("✅ Tamil SMS SID:", tamilSMS.sid);

      // 2️⃣ Make a voice call
      const call = await twilioClient.calls.create({
        twiml: `<Response><Say voice="alice">Hello ${PatientName}, this is a reminder that your vaccine ${VaccineName} is scheduled on ${dateStr}. Please contact your healthcare center.</Say></Response>`,
        from: "+12202770259",
        to: `+91${PatientMob}`,
      });

      console.log("📞 Call SID:", call.sid);

      res.json({ 
        success: true, 
        message: `SMS and call sent to ${PatientName}`, 
        smsDate: dateStr,
        smsSID: { english: englishSMS.sid, tamil: tamilSMS.sid },
        callSID: call.sid
      });
    } catch (notificationErr) {
      console.error("❌ Notification failed:", notificationErr);
      res.status(500).json({ success: false, message: "Notification failed", error: notificationErr.message });
    }
  });
});


console.log(" Cron job set up: SMS for rescheduled vaccines will run daily at 1:30 PM");
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
