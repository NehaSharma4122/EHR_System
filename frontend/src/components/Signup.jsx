import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, useParams, Link } from 'react-router-dom';

function Signup() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const { role } = useParams();
    const navigate = useNavigate();

    const handleSignup = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        try {
            const response = await axios.post(`http://127.0.0.1:8000/signup/${role}`, {
                username: username,
                password: password
            });
            setSuccess(response.data.message + " You will be redirected to login.");
            setTimeout(() => {
                navigate(`/login/${role}`);
            }, 2000);
        } catch (error) {
            console.error('Signup failed:', error);
            setError(error.response?.data?.detail || 'Signup failed. Please try another username.');
        }
    };

    return (
        <div className="container form-container">
            <h2>Sign Up as {role.charAt(0).toUpperCase() + role.slice(1)}</h2>
            <form onSubmit={handleSignup}>
                <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Choose a Username" className="form-input" required />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Choose a Password" className="form-input" required />
                <button type="submit" className="btn btn-primary">Sign Up</button>
                {error && <p className="error-message">{error}</p>}
                {success && <p style={{ color: 'green' }}>{success}</p>}
            </form>
            <p style={{ marginTop: '1rem' }}>
                Already have an account? <Link to={`/login/${role}`} style={{ color: 'var(--primary-blue)' }}>Log In</Link>
            </p>
        </div>
    );
}

export default Signup;