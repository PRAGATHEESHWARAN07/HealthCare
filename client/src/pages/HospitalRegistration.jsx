import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./HospitalRegistration.css";

export default function HospitalRegistration() {
  const [formData, setFormData] = useState({
    Hid: "",
    Userid: "",
    Pwd: "",
    Hospitalname: "",
    Address: "",
    Mob: "",
    Email: "",
  });

  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("http://localhost:5000/api/hospital-register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      if (data.success) {
        setMessage("Hospital registered successfully!");
        setFormData({
          Hid: "",
          Userid: "",
          Pwd: "",
          Hospitalname: "",
          Address: "",
          Mob: "",
          Email: "",
        });
      } else {
        setMessage(data.message);
      }
    } catch (error) {
      setMessage("Server error. Please try again.");
    }
  };

  return (
    <>
      {/* ✅ Navbar OUTSIDE registration box */}
      <nav className="navbar">
        <div className="logo">Healthcare Management</div>
        <ul className="menu">
          <li><Link to="/">Home</Link></li>
          <li><Link to="/healthcare-login">Health Care Login</Link></li>
          <li><Link to="/hospital-login">Hospital Login</Link></li>
        </ul>
      </nav>

      {/* ✅ Registration Box */}
      <div className="registration-page">
        <h1>Hospital Registration</h1>
        {message && <p className="message">{message}</p>}
        <form onSubmit={handleSubmit} className="registration-form">
          
          <input name="Userid" value={formData.Userid} onChange={handleChange} placeholder="User ID" required />
          <input name="Pwd" type="password" value={formData.Pwd} onChange={handleChange} placeholder="Password" required />
          <input name="Hospitalname" value={formData.Hospitalname} onChange={handleChange} placeholder="Hospital Name" required />
          <input name="Address" value={formData.Address} onChange={handleChange} placeholder="Address" required />
          <input name="Mob" value={formData.Mob} onChange={handleChange} placeholder="Mobile Number" required />
          <input name="Email" type="email" value={formData.Email} onChange={handleChange} placeholder="Email" required />
          <button type="submit">Register</button>
        </form>
        
      </div>
       {/* Footer */}
      <footer className="footer">
        <p>© {new Date().getFullYear()} Healthcare Management. All rights reserved.</p>
      </footer>
    </>
  );
}
