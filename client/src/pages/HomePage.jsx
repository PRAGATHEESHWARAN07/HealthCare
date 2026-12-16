import React from "react";
import "./HomePage.css";


// Import images
import HeroImage from "../assets/r1.jpg";
import HealthcareImg from "../assets/r2.jpg";
import HospitalImg from "../assets/r3.jpg";

export default function HomePage() {
  return (
    <div className="homepage">
      {/* Navbar */}
      <nav className="navbar">
        <div className="logo">Healthcare Management</div>
        <ul className="menu">
          <li><a href="/healthcare-login">Health Care</a></li>
          <li><a href="/hospital-login">Hospital</a></li>
        </ul>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <h1>Welcome to Healthcare Management</h1>
        <p>Supporting pregnancy women and infant child care with smart healthcare solutions.</p>
        <button className="cta-button">Get Started</button>
        <div className="hero-image">
          <img src={HeroImage} alt="Healthcare Hero" />
        </div>
      </section>

      {/* Health Care Section */}
      <section id="healthcare" className="section">
        <h2>Health Care</h2>
        <p>Track pregnancy vaccination time and medical reminders for mothers and infants.</p>
        <div className="section-image">
          <img src={HealthcareImg} alt="Health Care" />
        </div>
      </section>

      {/* Hospital Section */}
      <section id="hospital" className="section">
        <h2>Hospital</h2>
        <p>Find hospitals, schedule appointments, and manage patient visits.</p>
         <div className="section-image">
          <img src={HospitalImg} alt="Hospital" />
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <p>© {new Date().getFullYear()} Healthcare Management. All rights reserved.</p>
      </footer>
    </div>
  );
}
