import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import HealthCareLogin from "./pages/HealthCareLogin";
import HospitalLogin from "./pages/HospitalLogin";
import HealthMain from "./pages/HealthMain";
import HospitalMain from "./pages/Hospitalmain";
import HospitalRegistration from "./pages/HospitalRegistration";
import Addpatientpage from "./pages/AddPatient";
import ViewHospitals from "./pages/ViewHospitals";
import Patientallotment from "./pages/PatientAllotment";
import Patientallotmentdet from "./pages/AllottedPatients";
import Vaccine from "./pages/Vaccine";
import VaccinationShedule from "./pages/VaccinationShedule";


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/healthcare-login" element={<HealthCareLogin />} />
        <Route path="/hospital-login" element={<HospitalLogin />} />
         <Route path="/health-main" element={<HealthMain />} />
           <Route path="/hospital-main" element={<HospitalMain />} />
         <Route path="/hospital-register" element={<HospitalRegistration />} />
          <Route path="/add-patient" element={<Addpatientpage />} />
          <Route path="/view-hospitals" element={<ViewHospitals />} />
          <Route path="/PatientAllotment" element={<Patientallotment />} />
            <Route path="/AllottedPatients" element={<Patientallotmentdet />} />
          <Route path="/send-notification" element={<Vaccine />} />
          <Route path="/vaccination-schedule" element={<VaccinationShedule />} />


      </Routes>
    </Router>
  );
}

export default App;
