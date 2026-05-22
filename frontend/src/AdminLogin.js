import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from './Header'; // Optional: if we want the main header, but design implies standalone page. Keeping it clean for now.
import { endpoints } from './api';
import './AdminLogin.css';

import logo from './assets/skillbridge_logo.png';

function AdminLogin() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Using existing auth endpoint, assuming 'admin' role handling is done on backend or we check it here
            const response = await fetch(endpoints.auth.adminLogin, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });
            const data = await response.json();

            if (response.ok) {
                // Check if user is actually an admin
                if (data.user.role === 'admin' || email === 'admin@skillbridge.com') { // Fallback check for demo
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('user', JSON.stringify(data.user));
                    // Redirect to admin dashboard (or main dashboard for now if admin dash doesn't exist)
                    navigate('/admin-dashboard');
                } else {
                    alert('Access Denied: You do not have administrator privileges.');
                }
            } else {
                alert(data.message || 'Login failed');
            }
        } catch (error) {
            console.error('Admin Login Error:', error);
            alert('Network Error. Please check your connection.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-login-container">
            {/* Left Side - Red Theme */}
            <div className="admin-left">
                <div className="admin-logo-area">
                    <img src={logo} alt="SkillBridge" style={{ height: '120px' }} />
                </div>

                <div className="admin-title-group">
                    <div className="admin-shield-icon">🛡️</div>
                    <h2>Admin Access</h2>
                </div>

                <p>Restricted access for system administrators only. Manage the entire SkillBridge platform from here.</p>

                <div className="admin-feature-list">
                    <div className="admin-feature-item">
                        <div className="admin-feature-icon">👥</div>
                        <div className="admin-feature-text">
                            <strong>User Management</strong>
                            <span>Control all freelancers and clients</span>
                        </div>
                    </div>

                    <div className="admin-feature-item">
                        <div className="admin-feature-icon">🤖</div>
                        <div className="admin-feature-text">
                            <strong>AI System Control</strong>
                            <span>Calibrate and monitor AI models</span>
                        </div>
                    </div>

                    <div className="admin-feature-item">
                        <div className="admin-feature-icon">📊</div>
                        <div className="admin-feature-text">
                            <strong>Analytics Dashboard</strong>
                            <span>Platform-wide insights and reports</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="admin-right">
                <div className="admin-login-box">
                    <div className="admin-header">
                        <h3><span className="lock-icon">🔒</span> Admin Login</h3>
                        <p>Enter your administrator credentials</p>
                    </div>



                    <form onSubmit={handleLogin}>
                        <div className="admin-form-group">
                            <label>Admin Email Address</label>
                            <input
                                type="email"
                                className="admin-input"
                                placeholder="admin@skillbridge.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="admin-form-group">
                            <label>Admin Password</label>
                            <div className="admin-input-wrapper" style={{ position: 'relative' }}>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    className="admin-input"
                                    placeholder="Enter admin password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    style={{ width: '100%', paddingRight: '50px' }}
                                />
                                <button
                                    type="button"
                                    className="admin-password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                    style={{
                                        position: 'absolute',
                                        right: '15px',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        background: 'none',
                                        border: 'none',
                                        cursor: 'pointer',
                                        fontSize: '18px',
                                        color: '#ef4444' // Admin red theme
                                    }}
                                >
                                    {showPassword ? '👁️' : '👁️‍🗨️'}
                                </button>
                            </div>
                        </div>

                        <button type="submit" className="btn-admin-login" disabled={loading}>
                            {loading ? 'Authenticating...' : 'Login to Admin Panel'}
                        </button>
                    </form>

                    <button className="btn-back-home" onClick={() => navigate('/')}>
                        ← Back to Home
                    </button>

                    <div className="security-alert">
                        ⚠️ This is a protected area. Unauthorized access attempts are logged.
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AdminLogin;
