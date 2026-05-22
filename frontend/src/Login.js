// Login.js
import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import Header from './Header';
import Toast from './Toast';
import AuthAnimation from './AuthAnimation';
import { endpoints } from './api';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [toast, setToast] = useState(null);
  const [showAuthAnim, setShowAuthAnim] = useState(false);
  const [view, setView] = useState('LOGIN'); // LOGIN, FORGOT, VERIFY, RESET
  const [showPassword, setShowPassword] = useState(false);
  const location = useLocation();

  React.useEffect(() => {
    if (location.state?.error) {
      setToast({ type: 'error', message: location.state.error });
      // Clear the state to avoid showing the error again on refresh
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  React.useEffect(() => {
    const savedEmail = localStorage.getItem('rememberedEmail');
    const savedPassword = localStorage.getItem('rememberedPassword');
    if (savedEmail && savedPassword) {
      setEmail(savedEmail);
      setPassword(savedPassword);
      setRememberMe(true);
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(endpoints.auth.login, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (response.ok) {
        if (rememberMe) {
          localStorage.setItem('rememberedEmail', email);
          localStorage.setItem('rememberedPassword', password);
        } else {
          localStorage.removeItem('rememberedEmail');
          localStorage.removeItem('rememberedPassword');
        }
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));

        setShowAuthAnim(true);
        setTimeout(() => {
          window.location.href = '/dashboard';
        }, 1500);
      } else {
        setToast({ type: 'error', message: data.message || 'Login failed' });
      }
    } catch (error) {
      console.error('Login Error:', error);
      setToast({ type: 'error', message: 'Network Error. Check backend.' });
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    try {
      const resp = await fetch(endpoints.auth.forgotPassword, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await resp.json();
      if (resp.ok) {
        setToast({ type: 'success', message: 'OTP sent to your email!' });
        setView('VERIFY');
      } else {
        setToast({ type: 'error', message: data.message || 'Error occurred' });
      }
    } catch (err) {
      setToast({ type: 'error', message: 'Network Error' });
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    try {
      const resp = await fetch(endpoints.auth.verifyOtp, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      });
      const data = await resp.json();
      if (resp.ok) {
        setToast({ type: 'success', message: 'OTP verified!' });
        setView('RESET');
      } else {
        setToast({ type: 'error', message: data.message || 'Invalid OTP' });
      }
    } catch (err) {
      setToast({ type: 'error', message: 'Network Error' });
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setToast({ type: 'error', message: 'Passwords do not match' });
      return;
    }
    try {
      const resp = await fetch(endpoints.auth.resetPassword, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, password }),
      });
      const data = await resp.json();
      if (resp.ok) {
        setToast({ type: 'success', message: 'Password reset successful! Please login.' });
        setView('LOGIN');
        setPassword('');
      } else {
        setToast({ type: 'error', message: data.message || 'Error occurred' });
      }
    } catch (err) {
      setToast({ type: 'error', message: 'Network Error' });
    }
  };

  return (
    <div className="auth-page-wrapper">
      <Header />
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      {showAuthAnim && <AuthAnimation type="login" message="Login successful! Redirecting..." />}

      <div className="login-content">
        {/* Left Side - Welcome & Features */}
        <div className="login-left">
          <h2>Welcome Back<br />to SkillBridge</h2>
          <p>Continue your journey with AI-powered freelancing. Connect with opportunities that match your expertise.</p>

          <div className="feature-item">
            <div className="feature-icon-small">🎯</div>
            <div className="feature-text">
              <strong>Smart Matching</strong>
              <span>AI finds your perfect jobs</span>
            </div>
          </div>

          <div className="feature-item">
            <div className="feature-icon-small">🛡️</div>
            <div className="feature-text">
              <strong>Secure Platform</strong>
              <span>Fraud detection powered by AI</span>
            </div>
          </div>

          <div className="feature-item">
            <div className="feature-icon-small">⚡</div>
            <div className="feature-text">
              <strong>Fast Payments</strong>
              <span>Get paid on time, every time</span>
            </div>
          </div>
        </div>

        {/* Right Side - Forms */}
        <div className="login-right">
          {view === 'LOGIN' && (
            <>
              <div className="login-header">
                <h3>Login to Your Account</h3>
                <p>Enter your credentials to continue</p>
              </div>
              <form onSubmit={handleLogin}>
                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Password</label>
                  <div className="password-input-wrapper" style={{ position: 'relative' }}>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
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
                <div className="form-options">
                  <label className="remember-me">
                    <input 
                      type="checkbox" 
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    /> Remember me
                  </label>
                  <button
                    type="button"
                    className="forgot-password"
                    onClick={() => setView('FORGOT')}
                  >
                    Forgot Password?
                  </button>
                </div>
                <button type="submit" className="btn-full-width">Login</button>
                <div className="register-link">
                  Don't have an account? <a href="/register">Register here</a>
                </div>
                <div className="divider">Or continue with</div>
                <div className="social-login">
                  <button
                    type="button"
                    className="social-btn"
                    onClick={() => window.location.href = `${endpoints.auth.googleOAuth}`}
                  >
                    <span style={{ color: '#EA4335', fontWeight: 'bold' }}>G</span> Google
                  </button>
                  <button
                    type="button"
                    className="social-btn"
                    onClick={() => window.location.href = `${endpoints.auth.facebookOAuth}`}
                  >
                    <span style={{ color: '#1877F2', fontWeight: 'bold' }}>f</span> Facebook
                  </button>
                </div>
              </form>
            </>
          )}

          {view === 'FORGOT' && (
            <>
              <div className="login-header">
                <h3>Forgot Password?</h3>
                <p>Enter your registered email to receive an OTP</p>
              </div>
              <form onSubmit={handleForgotPassword}>
                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                  />
                </div>
                <button type="submit" className="btn-full-width">Send OTP</button>
                <div style={{ textAlign: 'center', marginTop: '20px' }}>
                  <button
                    type="button"
                    onClick={() => setView('LOGIN')}
                    style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}
                  >
                    Back to Login
                  </button>
                </div>
              </form>
            </>
          )}

          {view === 'VERIFY' && (
            <>
              <div className="login-header">
                <h3>Verify OTP</h3>
                <p>We've sent a 6-digit code to <strong>{email}</strong></p>
              </div>
              <form onSubmit={handleVerifyOTP}>
                <div className="form-group">
                  <label>Enter OTP</label>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="123456"
                    maxLength="6"
                    required
                    style={{ textAlign: 'center', letterSpacing: '8px', fontSize: '24px' }}
                  />
                </div>
                <button type="submit" className="btn-full-width">Verify OTP</button>
                <div style={{ textAlign: 'center', marginTop: '20px' }}>
                  <button
                    type="button"
                    onClick={() => setView('FORGOT')}
                    style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}
                  >
                    Resend Code
                  </button>
                </div>
              </form>
            </>
          )}

          {view === 'RESET' && (
            <>
              <div className="login-header">
                <h3>Reset Password</h3>
                <p>Create a new secure password for your account</p>
              </div>
              <form onSubmit={handleResetPassword}>
                <div className="form-group">
                  <label>New Password</label>
                  <div className="password-input-wrapper" style={{ position: 'relative' }}>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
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
                        color: 'var(--text-secondary)'
                      }}
                    >
                      {showPassword ? '👁️' : '👁️‍🗨️'}
                    </button>
                  </div>
                </div>
                <div className="form-group">
                  <label>Confirm Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                  />
                </div>
                <button type="submit" className="btn-full-width">Update Password</button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Login;
