import React from 'react';
import { Link } from 'react-router-dom';
import '../App.css';

function RoleSelection() {
    return (
        <div className="container" style={{ marginTop: '4rem' }}>
            <h2>Select Your Role to Continue</h2>
            <p style={{ marginBottom: '3rem' }}>
                Please choose whether you are a patient or a healthcare provider.
            </p>
            <div className="role-selection-wrapper">
                <div className="role-card">
                    <h3>For Patients</h3>
                    <p>Access your health records, manage documents, and connect with your provider.</p>
                    <div className="role-card-buttons">
                        <Link to="/login/patient"><button className="btn btn-primary">Login</button></Link>
                        <Link to="/signup/patient"><button className="btn btn-outline">Sign Up</button></Link>
                    </div>
                </div>
                <div className="role-card">
                    <h3>For Doctors</h3>
                    <p>View patient histories, manage records, and provide care with our secure platform.</p>
                    <div className="role-card-buttons">
                        <Link to="/login/doctor"><button className="btn btn-primary">Login</button></Link>
                        <Link to="/signup/doctor"><button className="btn btn-outline">Sign Up</button></Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default RoleSelection;