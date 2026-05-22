import React from 'react';

function TrustSection() {
  const logos = [
    { name: "GlobalTech", icon: "🌐" },
    { name: "InnoSoft", icon: "🚀" },
    { name: "FutureLabs", icon: "🧪" },
    { name: "CyberSec", icon: "🛡️" },
    { name: "DataFlow", icon: "📊" },
    { name: "AiCore", icon: "🧠" }
  ];

  return (
    <section className="trust-section">
      <p className="trust-label">Trusted by industry leaders worldwide</p>
      <div className="logo-grid">
        {logos.map((logo, index) => (
          <div key={index} className="trust-logo">
            <span className="logo-icon">{logo.icon}</span>
            <span className="logo-name">{logo.name}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default TrustSection;
