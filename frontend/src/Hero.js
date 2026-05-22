import React from 'react';
import { useNavigate } from 'react-router-dom';

function Hero() {
  const navigate = useNavigate();
  return (
    <section className="hero">
      <div style={{
        display: 'inline-block',
        padding: '8px 20px',
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: '30px',
        fontSize: '13px',
        fontWeight: '500',
        marginBottom: '24px',
        border: '1px solid rgba(255,255,255,0.2)',
        backdropFilter: 'blur(4px)'
      }}>
        ✨ AI-Powered Freelancing Platform
      </div>

      <h2>Find Talent, Matched by AI</h2>
      <p style={{ fontSize: '18px', marginBottom: '40px', opacity: '0.8' }}>
        Multilingual • Fraud-Proof • Future-Ready
      </p>

      <div className="hero-buttons">
        <button className="btn-white" onClick={() => navigate('/register')}>Post a Job</button>
        <button className="btn-outline-white" onClick={() => navigate('/register')}>Offer Services</button>
      </div>
    </section>
  );
}

export default Hero;
