// import React, { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import "./HealthCareLogin.css"; // CSS file for styling

// export default function HealthCareLogin() {
//   const [userid, setUserid] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//   const navigate = useNavigate();

//   const handleSubmit = async (e) => {
//   e.preventDefault();

//   try {
//     const response = await fetch("http://localhost:5000/api/hospital-login", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ userid, password }),
//     });

//     const data = await response.json(); // 👈 parse JSON here

//     if (data.success) {
//       localStorage.setItem("hospitalId", data.hospitalId); // 👈 save Hid
//       navigate("/hospital-main");
//     } else {
//       setError(data.message);
//     }
//   } catch (error) {
//     console.error("❌ Login error:", error);
//     setError("Server error. Try again later.");
//   }
// };


//   return (
//     <div className="login-page">
//       {/* Navbar */}
//       <nav className="navbar">
//         <div className="logo">Healthcare Management</div>
//         <ul className="menu">
//           <li><Link to="/">Home</Link></li>
//           <li><Link to="/healthcare-login" className="active">Health Care Login</Link></li>
//           <li><Link to="/hospital-login">Hospital Login</Link></li>
//         </ul>
//       </nav>

//       {/* Login Form */}
//       <div className="login-form-container">
//         <h1>Hospital Login</h1>
//         {error && <p className="error">{error}</p>}
//         <form onSubmit={handleSubmit}>
//           <input
//             type="text"
//             placeholder="User ID"
//             value={userid}
//             onChange={(e) => setUserid(e.target.value)}
//             required
//           />
//           <input
//             type="password"
//             placeholder="Password"
//             value={password}
//             onChange={(e) => setPassword(e.target.value)}
//             required
//           />
//           <button type="submit">Login</button>
//           <a href="/hospital-register">New Registration?</a>
//         </form>
//       </div>
//        {/* Footer */}
//       <footer className="footer">
//         <p>© {new Date().getFullYear()} Healthcare Management. All rights reserved.</p>
//       </footer>
//     </div>

    
//   );
       
// }

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./HealthCareLogin.css";

export default function HealthCareLogin() {
  const [userid, setUserid] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); // clear previous errors

    try {
      const response = await fetch("http://localhost:5000/api/hospital-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userid, password }),
      });

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }

      const data = await response.json();

      if (data.success) {
        // Save hospital info to localStorage
        localStorage.setItem("hospitalId", data.hospitalId);
        localStorage.setItem("hospitalName", data.hospitalName);

        // Navigate to hospital main page
        navigate("/hospital-main");
      } else {
        setError(data.message);
      }
    } catch (err) {
      console.error("❌ Login error:", err);
      setError("Server error. Please try again later.");
    }
  };

  return (
    <div className="login-page">
      {/* Navbar */}
      <nav className="navbar">
        <div className="logo">Healthcare Management</div>
        <ul className="menu">
          <li><Link to="/">Home</Link></li>
          <li><Link to="/healthcare-login" className="active">Health Care Login</Link></li>
          <li><Link to="/hospital-login">Hospital Login</Link></li>
        </ul>
      </nav>

      {/* Login Form */}
      <div className="login-form-container">
        <h1>Hospital Login</h1>
        {error && <p className="error">{error}</p>}
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="User ID"
            value={userid}
            onChange={(e) => setUserid(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit">Login</button>
          <Link to="/hospital-register" className="register-link">New Registration?</Link>
        </form>
      </div>

      {/* Footer */}
      <footer className="footer">
        <p>© {new Date().getFullYear()} Healthcare Management. All rights reserved.</p>
      </footer>
    </div>
  );
}
