import React, { useState } from 'react';
import axios from 'axios';

function PatientAccess() {
    const [patientId, setPatientId] = useState('');
    const [otp, setOtp] = useState('');
    const [patientHistory, setPatientHistory] = useState(null);
    const [error, setError] = useState('');

    const handleAccessHistory = async (e) => {
        e.preventDefault();
        setError('');
        setPatientHistory(null);
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`http://127.0.0.1:8000/doctor/patient/${patientId}?otp=${otp}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPatientHistory(response.data);
        } catch (error) {
            console.error('Failed to access patient history:', error);
            setError(error.response?.data?.detail || 'Failed to access patient history.');
        }
    };

    return (
        <div className="container form-container">
            <h2>Access Patient Medical History</h2>
            <form onSubmit={handleAccessHistory}>
                <input type="text" value={patientId} onChange={(e) => setPatientId(e.target.value)} placeholder="Patient ID (MongoDB ObjectId)" className="form-input" required />
                <input type="text" value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="OTP from Patient" className="form-input" required />
                <button type="submit" className="btn btn-primary">Get History</button>
                {error && <p className="error-message">{error}</p>}
            </form>

            {patientHistory && (
                <div className="dashboard-card" style={{ marginTop: '2rem' }}>
                    <h3>Patient Medical History</h3>
                    <p><strong>Name:</strong> {patientHistory.full_name}</p>
                    <p><strong>Age:</strong> {patientHistory.age}</p>
                    <p><strong>Blood Group:</strong> {patientHistory.blood_group}</p>
                    <p><strong>Allergies:</strong> {patientHistory.allergies}</p>
                </div>
            )}
        </div>
    );
}

export default PatientAccess;