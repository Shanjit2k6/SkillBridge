import React from 'react';

function Features() {
  const features = [
    {
      title: "mBERT Semantic Matching",
      description: "24 European languages supported via mBERT AI for precise multilingual project alignment.",
      icon: "🌍"
    },
    {
      title: "Elite Fraud Shield",
      description: "AI-driven fraud detection with 99% accuracy and SHAP explainability for total security.",
      icon: "🛡️"
    },
    {
      title: "Skill Inflection Predictor",
      description: "Predicts skill obsolescence and offers upskilling paths to stay ahead of the curve.",
      icon: "📈"
    },
  ];

  const comparisons = [
    { feature: "Multilingual Matching", traditional: "Limited support", skillbridge: "24 European languages (mBERT)" },
    { feature: "Fraud Detection", traditional: "Basic checks", skillbridge: "AI-driven (99% Accuracy)" },
    { feature: "Job Displacement Prediction", traditional: "Not available", skillbridge: "Skill obsolescence monitoring" },
    { feature: "Blockchain Integration", traditional: "Not integrated", skillbridge: "Secure & Transparent Ledger" },
    { feature: "Real-Time Processing", traditional: "Slower matching", skillbridge: "Instant AI synchronization" }
  ];

  return (
    <section className="features">
      <h3 className="section-title">Why Elite Choose SkillBridge?</h3>
      <p style={{ color: 'var(--text-light)', marginBottom: '40px' }}>
        Redefining the standard of freelancing with cutting-edge AI and Blockchain technology.
      </p>

      <div className="feature-list" style={{ marginBottom: '60px' }}>
        {features.map((feature, index) => (
          <div key={index} className="feature-card">
            <div className="feature-icon-wrapper">
              <span className="feature-icon">{feature.icon}</span>
            </div>
            <h4>{feature.title}</h4>
            <p>{feature.description}</p>
          </div>
        ))}
      </div>

      <div className="comparison-container" style={{ maxWidth: '900px', margin: '0 auto', background: 'var(--card-bg)', borderRadius: '24px', border: '1px solid var(--border-color)', overflow: 'hidden',
         backdropFilter: 'blur(10px)' }}>
        <div style={{ padding: '24px', textAlign: 'center', borderBottom: '1px solid var(--border-color)', background: 'rgba(124,58,237,0.05)' }}>
          <h4 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: 'var(--text-primary)' }}>Competitor Analysis</h4>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: 'var(--glass-bg)' }}>
              <th style={{ padding: '16px 24px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 700 }}>FEATURE</th>
              <th style={{ padding: '16px 24px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 700 }}>TRADITIONAL PLATFORMS</th>
              <th style={{ padding: '16px 24px', fontSize: '13px', color: '#7c3aed', fontWeight: 800 }}>SKILLBRIDGE ELITE</th>
            </tr>
          </thead>
          <tbody>
            {comparisons.map((item, id) => (
              <tr key={id} style={{ borderBottom: id === comparisons.length - 1 ? 'none' : '1px solid var(--border-color)' }}>
                <td style={{ padding: '16px 24px', fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>{item.feature}</td>
                <td style={{ padding: '16px 24px', fontSize: '14px', color: 'var(--text-secondary)' }}>{item.traditional}</td>
                <td style={{ padding: '16px 24px', fontSize: '14px', color: 'var(--text-primary)', fontWeight: 700, background: 'rgba(124,58,237,0.02)' }}>
                  <span style={{ color: '#10b981', marginRight: '8px' }}>✓</span> {item.skillbridge}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default Features;
