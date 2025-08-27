import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function EditDoctorProfile() {
    const [formData, setFormData] = useState({
        full_name: '',
        qualifications: '',
        work_history: '',
        expertise: '',
        current_hospital_id: '',
        hospital_name: '',
        designation: ''
    });
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const token = localStorage.getItem('token');
            await axios.put('http://127.0.0.1:8000/doctors/me', formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            navigate('/doctor/dashboard');
        } catch (err) {
            setError('Failed to update profile. Please try again.');
            console.error(err);
        }
    };

    return (
        <div className="container form-container">
            <h2>Complete Your Professional Profile</h2>
            <form onSubmit={handleSubmit}>
                <input name="full_name" value={formData.full_name} onChange={handleChange} placeholder="Full Name" className="form-input" required />
                <input name="qualifications" value={formData.qualifications} onChange={handleChange} placeholder="Qualifications (e.g., MD, PhD)" className="form-input" required />
                <input name="expertise" value={formData.expertise} onChange={handleChange} placeholder="Area of Expertise (e.g., Cardiology)" className="form-input" />
                <input name="hospital_name" value={formData.hospital_name} onChange={handleChange} placeholder="Current Hospital Name" className="form-input" />
                <input name="designation" value={formData.designation} onChange={handleChange} placeholder="Designation (e.g., Senior Consultant)" className="form-input" />
                <textarea name="work_history" value={formData.work_history} onChange={handleChange} placeholder="Work History" className="form-input" />
                <button type="submit" className="btn btn-primary">Save and Continue</button>
                {error && <p className="error-message">{error}</p>}
            </form>
        </div>
    );
}

export default EditDoctorProfile;