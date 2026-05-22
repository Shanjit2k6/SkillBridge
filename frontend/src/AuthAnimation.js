import React from 'react';
import ReactDOM from 'react-dom';
import './AuthAnimation.css';

const AuthAnimation = ({ type, message }) => {
    return ReactDOM.createPortal(
        <div className={`auth-anim-overlay auth-anim-overlay-${type}`}>
            <div className="auth-anim-content">
                <div className="auth-anim-icon-container">
                    {type === 'login' ? (
                        <div className="auth-anim-check">
                            <svg viewBox="0 0 52 52" className="checkmark">
                                <circle className="checkmark-circle" fill="none" cx="26" cy="26" r="25" />
                                <path className="checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8" />
                            </svg>
                        </div>
                    ) : (
                        <div className="auth-anim-logout">
                            <div className="logout-pulse"></div>
                            <span style={{ fontSize: '40px', display: 'inline-block' }}>👋</span>
                        </div>
                    )}
                </div>
                <h2 className="auth-anim-text">{message}</h2>
            </div>
        </div>,
        document.body
    );
};

export default AuthAnimation;
