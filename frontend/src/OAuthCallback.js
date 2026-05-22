// OAuthCallback.js - Handles OAuth redirect from backend
import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

function OAuthCallback() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    useEffect(() => {
        const token = searchParams.get('token');
        const userStr = searchParams.get('user');
        const error = searchParams.get('error');

        if (error) {
            // Redirect to login with error message
            navigate('/login', {
                state: { error: 'Authentication failed. Please try again.' }
            });
            return;
        }

        if (token && userStr) {
            try {
                const user = JSON.parse(decodeURIComponent(userStr));

                // Store token and user data
                localStorage.setItem('token', token);
                localStorage.setItem('user', JSON.stringify(user));

                // Redirect to dashboard
                window.location.href = '/dashboard';
            } catch (err) {
                console.error('Error parsing user data:', err);
                navigate('/login', {
                    state: { error: 'Authentication error. Please try again.' }
                });
            }
        } else {
            navigate('/login');
        }
    }, [searchParams, navigate]);

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
            background: '#f8fafc'
        }}>
            <div style={{ textAlign: 'center' }}>
                <div style={{
                    fontSize: '48px',
                    marginBottom: '20px',
                    animation: 'spin 1s linear infinite'
                }}>⚡</div>
                <h2 style={{ color: '#334155' }}>Completing authentication...</h2>
                <p style={{ color: '#64748b' }}>Please wait while we log you in.</p>
            </div>
            <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
        </div>
    );
}

export default OAuthCallback;
