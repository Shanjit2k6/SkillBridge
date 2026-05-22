import React from 'react';

function Testimonials() {
  const reviews = [
    {
      name: "Sarah Johnson",
      role: "CEO at TechFlow",
      text: "SkillBridge's AI matching saved us weeks of searching. We found the perfect developer in hours.",
      avatar: "👩‍💼"
    },
    {
      name: "David Chen",
      role: "Freelance Designer",
      text: "The fraud protection gives me peace of mind. I know I'll get paid for my hard work every time.",
      avatar: "👨‍🎨"
    },
    {
      name: "Elena Rodriguez",
      role: "Marketing Manager",
      text: "Multilingual support is a game changer for our global team. Highly recommended for any business.",
      avatar: "👩‍🔬"
    }
  ];

  return (
    <section className="testimonials">
      <h3 className="section-title">What Our Users Say</h3>
      <div className="testimonials-grid">
        {reviews.map((review, index) => (
          <div key={index} className="testimonial-card">
            <div className="testimonial-header">
              <span className="user-avatar">{review.avatar}</span>
              <div>
                <h5>{review.name}</h5>
                <p>{review.role}</p>
              </div>
            </div>
            <p className="testimonial-text">"{review.text}"</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Testimonials;
