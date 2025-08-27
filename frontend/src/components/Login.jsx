import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { role } = useParams();
    const { login } = useAuth();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const formData = new URLSearchParams();
            formData.append('username', username);
            formData.append('password', password);

            const response = await axios.post('http://127.0.0.1:8000/token', formData, {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
            });

            login(response.data.access_token, role);

            if (role === 'patient') {
                navigate('/patient/dashboard');
            } else {
                navigate('/doctor/dashboard');
            }
        } catch (error) {
            console.error('Login failed:', error);
            setError('Login failed. Please check your username and password.');
        }
    };

    return (
        <div className="container form-container">
            <h2>Login as {role.charAt(0).toUpperCase() + role.slice(1)}</h2>
            <form onSubmit={handleLogin}>
                <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" className="form-input" required />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="form-input" required />
                <button type="submit" className="btn btn-primary">Login</button>
                {error && <p className="error-message">{error}</p>}
            </form>
            <p style={{ marginTop: '1rem' }}>
                Don't have an account? <Link to={`/signup/${role}`} style={{ color: 'var(--primary-blue)' }}>Sign Up</Link>
            </p>
        </div>
    );
}

export default Login;