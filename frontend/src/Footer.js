import logo from './assets/skillbridge_logo.png';

function Footer() {
  return (
    <>
      <div className="footer-cta">
        <h2>Ready to Get Started?</h2>
        <p style={{ marginBottom: '30px', opacity: 0.9 }}>Join thousands of freelancers and clients using AI-powered matching</p>
        <button className="btn-white" style={{ padding: '14px 40px', borderRadius: '50px' }}>Create Account - It's Free</button>
      </div>

      <footer className="main-footer">
        <div className="footer-grid">
          <div className="footer-brand">
            <img src={logo} alt="SkillBridge" className="footer-logo" />
            <p>Revolutionizing the future of work through semantic matching and AI fraud detection.</p>
            <div className="footer-socials">
              <span>🐦</span> <span>📸</span> <span>💼</span>
            </div>
          </div>

          <div className="footer-links">
            <h4>Platform</h4>
            <ul>
              <li>Browse Jobs</li>
              <li>Browse Freelancers</li>
              <li>Success Stories</li>
              <li>AI Shield</li>
            </ul>
          </div>

          <div className="footer-links">
            <h4>Support</h4>
            <ul>
              <li>Help Center</li>
              <li>Contact Us</li>
              <li>Trust & Safety</li>
              <li>Community</li>
            </ul>
          </div>

          <div className="footer-links">
            <h4>Company</h4>
            <ul>
              <li>About Us</li>
              <li>Careers</li>
              <li>Privacy Policy</li>
              <li>Terms of Service</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2024 SkillBridge AI. All rights reserved.</p>
          <div className="footer-legal">
            <span>Privacy</span> • <span>Terms</span> • <span>Cookies</span>
          </div>
        </div>
      </footer>
    </>
  );
}

export default Footer;

