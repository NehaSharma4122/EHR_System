import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

function DoctorDashboard() {
    const [doctorData, setDoctorData] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchDoctorData = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    navigate('/login/doctor');
                    return;
                }
                const response = await axios.get('http://127.0.0.1:8000/doctors/me', {
                    headers: { Authorization: `Bearer ${token}` }
                });

                if (!response.data.full_name) {
                    navigate('/doctor/profile/edit');
                } else {
                    setDoctorData(response.data);
                }
            } catch (error) {
                console.error('Failed to fetch doctor data:', error);
                navigate('/login/doctor');
            } finally {
                setLoading(false);
            }
        };
        fetchDoctorData();
    }, [navigate]);

    if (loading) {
        return <div className="container" style={{padding: '3rem'}}>Loading...</div>;
    }

    if (!doctorData) return null;

    return (
        <div className="container" style={{padding: '3rem'}}>
            <h2>Doctor Dashboard</h2>
            <div className="dashboard-card">
                <p><strong>Full Name:</strong> {doctorData.full_name}</p>
                <p><strong>Qualifications:</strong> {doctorData.qualifications}</p>
                <p><strong>Work History:</strong> {doctorData.work_history}</p>
                <p><strong>Expertise:</strong> {doctorData.expertise}</p>
                <p><strong>Hospital Name:</strong> {doctorData.hospital_name}</p>
                <p><strong>Designation:</strong> {doctorData.designation}</p>
            </div>
             <div style={{marginTop: '2rem'}}>
                 <Link to="/doctor/profile/edit"><button className="btn btn-outline">Edit Profile</button></Link>
            </div>
        </div>
    );
}

export default DoctorDashboard;