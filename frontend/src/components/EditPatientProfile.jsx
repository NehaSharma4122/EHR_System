import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function EditPatientProfile() {
    const [formData, setFormData] = useState({
        full_name: '',
        age: '',
        address: '',
        blood_group: '',
        allergies: '',
        family_health_conditions: ''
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
            const dataToSend = { ...formData, age: Number(formData.age) || 0 };
            
            await axios.put('http://127.0.0.1:8000/patients/me', dataToSend, {
                headers: { Authorization: `Bearer ${token}` }
            });
            navigate('/patient/dashboard');
        } catch (err) {
            setError('Failed to update profile. Please try again.');
            console.error(err);
        }
    };

    return (
        <div className="container form-container">
            <h2>Complete Your Profile</h2>
            <p>Please fill in your details to continue.</p>
            <form onSubmit={handleSubmit}>
                <input name="full_name" value={formData.full_name} onChange={handleChange} placeholder="Full Name" className="form-input" required />
                <input name="age" type="number" value={formData.age} onChange={handleChange} placeholder="Age" className="form-input" required />
                <input name="address" value={formData.address} onChange={handleChange} placeholder="Address" className="form-input" />
                <input name="blood_group" value={formData.blood_group} onChange={handleChange} placeholder="Blood Group (e.g., O+)" className="form-input" />
                <textarea name="allergies" value={formData.allergies} onChange={handleChange} placeholder="Known Allergies" className="form-input" />
                <textarea name="family_health_conditions" value={formData.family_health_conditions} onChange={handleChange} placeholder="Family Health Conditions" className="form-input" />
                <button type="submit" className="btn btn-primary">Save and Continue</button>
                {error && <p className="error-message">{error}</p>}
            </form>
        </div>
    );
}

export default EditPatientProfile;