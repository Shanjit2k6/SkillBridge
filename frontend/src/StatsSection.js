import React from 'react';

function StatsSection() {
  const stats = [
    { label: "Active Freelancers", value: "10k+", icon: "👥" },
    { label: "Successful Projects", value: "25k+", icon: "✅" },
    { label: "Community Rating", value: "4.9/5", icon: "⭐" },
    { label: "Support Global", value: "24/7", icon: "🌍" }
  ];

  return (
    <section className="stats-section">
      <div className="stats-container">
        {stats.map((stat, index) => (
          <div key={index} className="stat-box">
            <span className="stat-icon-large">{stat.icon}</span>
            <h3>{stat.value}</h3>
            <p>{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default StatsSection;
