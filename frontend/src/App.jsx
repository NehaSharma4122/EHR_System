// src/App.jsx
import React from "react";
import { Routes, Route, Link } from "react-router-dom";

// Import Components
import Navbar from "./components/Navbar";
import RoleSelection from "./components/RoleSelection";
import Login from "./components/Login";
import Signup from "./components/Signup";
import PatientDashboard from "./components/PatientDashboard";
import DoctorDashboard from "./components/DoctorDashboard";
import EditPatientProfile from "./components/EditPatientProfile";
import EditDoctorProfile from "./components/EditDoctorProfile";
import DocumentManager from "./components/DocumentManager";
import PatientAccess from "./components/PatientAccess";

// Import Assets
import heroIllustration from "./assets/doctor.jpg";
import iconEmergency from "./assets/cyber-security.png";
import iconAppointment from "./assets/medical-record.png";
import iconDoctors from "./assets/insights.png";

// Import CSS
import "./App.css";

// Home Component for the landing page
function Home() {
  return (
    <>
      <div className="container" id="intro">
        <section className="hero-section">
          <div className="hero-text">
            <h1>Bringing The Future Of Healthcare</h1>
            <p>
              A secure, patient-centric platform ensuring the integrity and
              accessibility of your health records. Seamlessly manage your
              medical history with confidence.
            </p>
            <Link to="/auth/select-role">
              <button className="btn btn-primary">Get Started</button>
            </Link>
          </div>
          <div id="main_img" className="hero-image">
            <img src={heroIllustration} alt="Healthcare Illustration" />
          </div>
        </section>
      </div>

      <div className="container">
        <section className="features-section">
          <div className="feature-card">
            <img src={iconEmergency} alt="Emergency Icon" className="icon" />
            <h3>Secure Records</h3>
            <p>Immutable history powered by blockchain technology.</p>
          </div>
          <div className="feature-card">
            <img
              src={iconAppointment}
              alt="Appointment Icon"
              className="icon"
            />
            <h3>Easy Access</h3>
            <p>Access your complete medical history anytime, anywhere.</p>
          </div>
          <div className="feature-card">
            <img src={iconDoctors} alt="Doctors Icon" className="icon" />
            <h3>Intelligent Insights</h3>
            <p>Interactive chatbot to help you understand your data.</p>
          </div>
        </section>
      </div>
    </>
  );
}

function App() {
  return (
    <>
      <Navbar/>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/auth/select-role" element={<RoleSelection />} />
          <Route path="/signup/:role" element={<Signup />} />
          <Route path="/login/:role" element={<Login />} />

          <Route path="/patient/dashboard" element={<PatientDashboard />} />
          <Route
            path="/patient/profile/edit"
            element={<EditPatientProfile />}
          />
          <Route path="/patient/documents" element={<DocumentManager />} />

          <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
          <Route path="/doctor/profile/edit" element={<EditDoctorProfile />} />
          <Route path="/doctor/access-patient" element={<PatientAccess />} />

          <Route
            path="/about"
            element={
              <div className="container" id="about_sec" style={{ padding: "3rem" }}>
                <h2 className="about_head">
                  About MediDoc: Your Health, Your Data, Your Control
                </h2>
                <p className="about_para">
                  <p>
                    At MediDoc, we believe you should be at the center of your
                    healthcare journey. For too long, medical records have been
                    locked away in filing cabinets or siloed in incompatible
                    systems, creating frustration for patients and obstacles for
                    providers.
                  </p>
                  <br />
                  <p>
                    We're changing that. We've built a new kind of health record
                    system—one designed for you.
                  </p>
                  <br />
                  <b className="bb">How does it work?</b>
                  <br />
                  <br />
                  <ul>
                    <li>
                      <b>Seamless Onboarding:</b> Simply snap a photo of your
                      old medical reports. Our advanced OCR technology instantly
                      digitizes and organizes them into your new, unified health
                      profile.
                    </li>
                    <li>
                      <b>A Complete Picture:</b> We bring all your health
                      information—from doctor's notes to lab results to imaging
                      reports—into one secure, easy-to-access platform.
                    </li>
                    <li>
                      <b>Unbreakable Security:</b> Using the power of
                      Blockchain, we create an immutable audit trail for your
                      data. You own it. You control it. You grant permission to
                      doctors, specialists, or family members with full
                      transparency, knowing the record cannot be altered or
                      tampered with.
                    </li>
                  </ul>
                </p>
              </div>
            }
          />
          <Route
            path="/contact"
            element={
              <div className="container" style={{ padding: "3rem" }}>
                <h2>Contact Us Page</h2>
              </div>
            }
          />
        </Routes>
      </main>
    </>
  );
}

export default App;
