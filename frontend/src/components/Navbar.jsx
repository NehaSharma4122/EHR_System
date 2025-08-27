import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
    const { isAuthenticated, userRole, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const renderPublicLinks = () => (
        <>
            <div className="nav-links">
                <Link to="/">Home</Link>
                <Link to="/about">About</Link>
                <Link to="/contact">Contact</Link>
            </div>
            <div>
                <Link to="/auth/select-role">
                    <button className="btn btn-primary">Login / Signup</button>
                </Link>
            </div>
        </>
    );

    const renderPatientLinks = () => (
        <>
            <div className="nav-links">
                <Link to="/patient/dashboard">Dashboard</Link>
                <Link to="/patient/documents">OCR / All Files</Link>
            </div>
            <div>
                <button onClick={handleLogout} className="btn btn-outline">Logout</button>
            </div>
        </>
    );

    const renderDoctorLinks = () => (
        <>
            <div className="nav-links">
                <Link to="/doctor/dashboard">Dashboard</Link>
                <Link to="/doctor/access-patient">Access Patient Info</Link>
            </div>
            <div>
                <button onClick={handleLogout} className="btn btn-outline">Logout</button>
            </div>
        </>
    );

    return (
        <header className="container">
            <nav className="navbar">
                <Link to="/" className="nav-brand">
                    MediDoc
                </Link>
                {!isAuthenticated && renderPublicLinks()}
                {isAuthenticated && userRole === 'patient' && renderPatientLinks()}
                {isAuthenticated && userRole === 'doctor' && renderDoctorLinks()}
            </nav>
        </header>
    );
}

export default Navbar;