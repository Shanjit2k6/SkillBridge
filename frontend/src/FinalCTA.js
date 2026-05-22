import React from 'react';
import { useNavigate } from 'react-router-dom';

function FinalCTA() {
  const navigate = useNavigate();
  return (
    <section className="final-cta">
      <div className="cta-box">
        <h2>Ready to Transform Your Career?</h2>
        <p>Join the future of freelancing with AI-powered matching and global security.</p>
        <div className="cta-buttons">
          <button className="btn-white-large" onClick={() => navigate('/register')}>Get Started Now</button>
          <button className="btn-outline-white-large" onClick={() => navigate('/browse-jobs')}>Browse Jobs</button>
        </div>
      </div>
    </section>
  );
}

export default FinalCTA;
