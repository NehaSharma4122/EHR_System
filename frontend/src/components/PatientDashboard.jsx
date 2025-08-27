import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

function PatientDashboard() {
    const [patientData, setPatientData] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchPatientData = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    navigate('/login/patient');
                    return;
                }
                const response = await axios.get('http://127.0.0.1:8000/patients/me', {
                    headers: { Authorization: `Bearer ${token}` }
                });

                if (!response.data.full_name) {
                    navigate('/patient/profile/edit');
                } else {
                    setPatientData(response.data);
                }
            } catch (error) {
                console.error('Failed to fetch patient data:', error);
                navigate('/login/patient');
            } finally {
                setLoading(false);
            }
        };
        fetchPatientData();
    }, [navigate]);

    if (loading) {
        return <div className="container" style={{padding: '3rem'}}>Loading...</div>;
    }

    if (!patientData) return null;

    return (
        <div className="container" style={{padding: '3rem'}}>
            <h2>Patient Dashboard</h2>
            <div className="dashboard-card">
                <p><strong>Full Name:</strong> {patientData.full_name}</p>
                <p><strong>Username:</strong> {patientData.username}</p>
                <p><strong>Age:</strong> {patientData.age}</p>
                <p><strong>Address:</strong> {patientData.address}</p>
                <p><strong>Blood Group:</strong> {patientData.blood_group}</p>
                <p><strong>Allergies:</strong> {patientData.allergies}</p>
                <p><strong>Family Health Conditions:</strong> {patientData.family_health_conditions}</p>
            </div>
            <div style={{marginTop: '2rem'}}>
                 <Link to="/patient/profile/edit"><button className="btn btn-outline">Edit Profile</button></Link>
            </div>
        </div>
    );
}

export default PatientDashboard;