import React, { useState } from 'react';

function HowItWorks() {
  const [activeTab, setActiveTab] = useState('client');

  const steps = {
    client: [
      { num: "01", title: "Post a Job", desc: "Describe your project or task and set your budget." },
      { num: "02", title: "AI Matching", desc: "Our AI finds the best freelancers for your specific needs." },
      { num: "03", title: "Get it Done", desc: "Collaborate securely and pay only when you're satisfied." }
    ],
    freelancer: [
      { num: "01", title: "Create Profile", desc: "Showcase your skills and experience to the world." },
      { num: "02", title: "Get Matched", desc: "Our AI notifies you of projects that fit your expertise." },
      { num: "03", title: "Earn Money", desc: "Deliver high-quality work and get paid instantly." }
    ]
  };

  return (
    <section className="how-it-works">
      <div className="section-header-centered">
        <h3 className="section-title">How SkillBridge Works</h3>
        <div className="tab-switcher">
          <button 
            className={`tab-btn ${activeTab === 'client' ? 'active' : ''}`}
            onClick={() => setActiveTab('client')}
          >
            For Clients
          </button>
          <button 
            className={`tab-btn ${activeTab === 'freelancer' ? 'active' : ''}`}
            onClick={() => setActiveTab('freelancer')}
          >
            For Freelancers
          </button>
        </div>
      </div>

      <div className="steps-grid">
        {steps[activeTab].map((step, index) => (
          <div key={index} className="step-card">
            <span className="step-number">{step.num}</span>
            <h4>{step.title}</h4>
            <p>{step.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default HowItWorks;
