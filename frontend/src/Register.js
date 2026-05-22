import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from './Header';
import Toast from './Toast';
import { endpoints } from './api';

function Register() {
  const navigate = useNavigate();
  const [toast, setToast] = useState(null);
  const [emailError, setEmailError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'freelancer'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Debounced email check
  useEffect(() => {
    if (!formData.email || !formData.email.includes('@')) {
      setEmailError('');
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(endpoints.auth.checkEmail(formData.email));
        const data = await res.json();
        if (data.exists) {
          setEmailError('This email is already registered. Want to login instead?');
        } else {
          setEmailError('');
        }
      } catch (err) {
        console.error("Email check error:", err);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [formData.email]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRoleSelect = (role) => {
    setFormData({ ...formData, role });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (emailError) {
      setToast({ type: 'error', message: 'Please use a different email address.' });
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setToast({ type: 'error', message: 'Passwords do not match!' });
      return;
    }

    try {
      const response = await fetch(endpoints.auth.register, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formData.role
        }),
      });
      const data = await response.json();

      if (response.ok) {
        if (data.token && data.user) {
          localStorage.setItem('token', data.token);
          localStorage.setItem('user', JSON.stringify(data.user));

          setToast({ type: 'success', message: `Welcome ${data.user.full_name}! Redirecting to your Dashboard...` });
          // Use a slightly shorter delay for better responsiveness and ensure state is clear
          setTimeout(() => {
            window.location.href = '/dashboard'; // Force a full reload to ensure localStorage is fresh
          }, 1000);
        } else {
          setToast({ type: 'success', message: 'Registration successful! Please login to continue.' });
          setTimeout(() => navigate('/login'), 1500);
        }
      } else {
        setToast({ type: 'error', message: data.message || 'Registration failed' });
      }
    } catch (error) {
      console.error('Registration Error:', error);
      setToast({ type: 'error', message: 'Network Error. Check backend.' });
    }
  };

  return (
    <div className="auth-page-wrapper">
      <Header />
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="login-content">
        {/* Left Side - Info Panel */}
        <div className="login-left">
          <h2>Join<br />SkillBridge<br />Today</h2>
          <p>Start your freelancing journey with AI-powered matching and fraud protection.</p>

          <div className="feature-item">
            <div className="feature-icon-small">✨</div>
            <div className="feature-text">
              <strong>AI-Powered Matching</strong>
              <span>Get matched with perfect opportunities using advanced algorithms</span>
            </div>
          </div>

          <div className="feature-item">
            <div className="feature-icon-small">🌍</div>
            <div className="feature-text">
              <strong>Global Opportunities</strong>
              <span>Work with clients from around the world</span>
            </div>
          </div>

          <div className="feature-item">
            <div className="feature-icon-small">💰</div>
            <div className="feature-text">
              <strong>Secure Payments</strong>
              <span>Protected transactions and timely payments</span>
            </div>
          </div>
        </div>

        {/* Right Side - Registration Form */}
        <div className="login-right">
          <div className="login-header">
            <h3>Create Your Account</h3>
            <p>Fill in your details to get started</p>
          </div>

          <form onSubmit={handleRegister}>
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
                required
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={emailError ? 'input-error' : ''}
                placeholder="you@example.com"
                required
              />
              {emailError && (
                <div style={{ color: '#ef4444', fontSize: '13px', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span>⚠️</span> {emailError} <a href="/login" style={{ color: '#2e67f8', fontWeight: 600 }}>Login</a>
                </div>
              )}
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="password-input-wrapper" style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                  style={{ width: '100%', paddingRight: '50px' }}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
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
                    color: 'var(--text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '5px'
                  }}
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label>Confirm Password</label>
              <div className="password-input-wrapper" style={{ position: 'relative' }}>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                  style={{ width: '100%', paddingRight: '50px' }}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={{
                    position: 'absolute',
                    right: '15px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '18px',
                    color: 'var(--text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '5px'
                  }}
                >
                  {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label style={{ marginBottom: '10px' }}>I want to:</label>
              <div className="role-selection-group">
                <div
                  className={`role-card ${formData.role === 'freelancer' ? 'active' : ''}`}
                  onClick={() => handleRoleSelect('freelancer')}
                >
                  <span>💼</span>
                  <p>Freelancer</p>
                </div>
                <div
                  className={`role-card ${formData.role === 'client' ? 'active' : ''}`}
                  onClick={() => handleRoleSelect('client')}
                >
                  <span>🏢</span>
                  <p>Client</p>
                </div>
              </div>
            </div>

            <div className="terms-checkbox">
              <input type="checkbox" required />
              <span>I agree to the Terms of Service and Privacy Policy</span>
            </div>

            <button type="submit" className="btn-full-width" disabled={!!emailError}>
              {emailError ? 'Email Taken' : 'Create Account'}
            </button>

            <div className="register-link">
              Already have an account? <a href="/login">Login here</a>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Register;
